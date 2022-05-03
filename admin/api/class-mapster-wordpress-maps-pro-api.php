<?php
  class Mapster_Wordpress_Maps_Pro_Admin_API {

    public function mapster_wp_maps_mass_edit_features() {
        register_rest_route('mapster-wp-maps', 'mass-edit', array(
            'methods'   => 'POST',
            'callback'  => 'mapster_wp_maps_mass_edit',
            'permission_callback' => function(){
                return current_user_can( 'edit_posts' );
            },
        ));

        function mapster_wp_maps_mass_edit($request) {

          $toReturn = array();

          global $wpdb;

          $body = $request->get_body();
          $decoded_body = json_decode($body);
          $categories = $decoded_body->categories;
          $post_ids = $decoded_body->post_ids;
          $json_mass_edit = $decoded_body->json_mass_edit;

          $ids_to_update = $post_ids;
          if(mapster_can_be_looped($categories)) {
            if(count($categories) > 0) {
              $args = array(
                'tax_query' => array(
                  array(
                    "taxonomy" => "wp-map-category",
                    "field" => "term_id",
                    "terms" => $categories,
                    "include_children" => false
                  )
                ),
                'posts_per_page' => -1
              );
              $the_query = new WP_Query( $args );
              if ( $the_query->have_posts() ) :
                while ( $the_query->have_posts() ) : $the_query->the_post();
                  array_push($ids_to_update, get_the_ID());
                endwhile;
              endif;
            }
          }

          foreach($ids_to_update as $post_id) {
            if(get_post_type($post_id) === 'mapster-wp-location') {
              update_posts($post_id, $json_mass_edit->point);
              update_posts($post_id, $json_mass_edit->popup);
            }
            if(get_post_type($post_id) === 'mapster-wp-line') {
              update_posts($post_id, $json_mass_edit->line);
              update_posts($post_id, $json_mass_edit->popup);
            }
            if(get_post_type($post_id) === 'mapster-wp-polygon') {
              update_posts($post_id, $json_mass_edit->polygon);
              update_posts($post_id, $json_mass_edit->popup);
            }
          }

          return array(
            "ids" => $ids_to_update
          );
        }

        function update_posts($post_id, $fields) {
          foreach($fields as $name=>$value) {
            update_field($name, $value, $post_id);
          }
        }
    }

    public function mapster_wp_maps_get_default_fields() {
        register_rest_route('mapster-wp-maps', 'get-mapster-fields', array(
            'methods'   => 'GET',
            'callback'  => 'mapster_wp_maps_get_fields',
            'permission_callback' => function(){
                return current_user_can( 'edit_posts' );
            },
        ));

        function mapster_wp_maps_get_fields() {

          $fields_to_exclude = ["field_6163b9b4b4ddc", "field_616377f9af36c", "field_61637961f8c23", "field_61637538a4710"];

          $point_fields = acf_get_fields('group_6163732e0426e');
          $line_fields = acf_get_fields('group_616377d62836b');
          $polygon_fields = acf_get_fields('group_616379566202f');
          $popup_fields = acf_get_fields('group_6163d357655f4');

          $reduced_fields = array(
            'point' => array(),
            'line' => array(),
            'polygon' => array(),
            'popup' => array()
          );
          foreach($point_fields as $field) {
            if(!in_array($field['key'], $fields_to_exclude)) {
              $reduced_fields['point'] = array_merge($reduced_fields['point'], reduce_fields($field, $fields_to_exclude));
            }
          }
          foreach($line_fields as $field) {
            if(!in_array($field['key'], $fields_to_exclude)) {
              $reduced_fields['line'] = array_merge($reduced_fields['line'], reduce_fields($field, $fields_to_exclude));
            }
          }
          foreach($polygon_fields as $field) {
            if(!in_array($field['key'], $fields_to_exclude)) {
              $reduced_fields['polygon'] = array_merge($reduced_fields['polygon'], reduce_fields($field, $fields_to_exclude));
            }
          }
          foreach($popup_fields as $field) {
            if(!in_array($field['key'], $fields_to_exclude)) {
              $reduced_fields['popup'] = array_merge($reduced_fields['popup'], reduce_fields($field, $fields_to_exclude));
            }
          }

          return $reduced_fields;
        }

        function reduce_fields($field, $fields_to_exclude, $parent_key = "") {
          $toReturn = array();
          if($field['type'] == 'group') {
            foreach($field['sub_fields'] as $sub_field) {
              if(!in_array($sub_field['key'], $fields_to_exclude)) {
                $toReturn = array_merge($toReturn, reduce_fields($sub_field, $fields_to_exclude, $parent_key . $field['name'] . '_'));
              }
            }
          } else {
            array_push($toReturn, array(
              "label" => $field['label'],
              "composite_name" => $parent_key . $field['name'],
              "default_value" => isset($field['default_value']) ? $field['default_value'] : null
            ));
          }

          return $toReturn;
        }
    }

    public function mapster_wp_maps_import_geojson_features() {
        register_rest_route('mapster-wp-maps', 'import-geojson', array(
            'methods'   => 'POST',
            'callback'  => 'mapster_wp_maps_import_geojson',
            'permission_callback' => function(){
                return current_user_can( 'edit_posts' );
            },
        ));

        function mapster_wp_maps_import_geojson($request) {

            global $wpdb;

            $body = $request->get_body();
            $decoded_body = json_decode($body);

            $geojson = $decoded_body->file;
            $import_json = $decoded_body->import_json;
            $category_id = $decoded_body->category;

            $marker_count = 0;
            $poly_count = 0;
            $line_count = 0;

            wp_defer_term_counting( true );
            wp_defer_comment_counting( true );
            $wpdb->query( 'SET autocommit = 0;' );

            if(mapster_can_be_looped($geojson->features)) {
              foreach($geojson->features as $feature) {
                $feature_copy = clone $feature;
                $feature_geojson = array(
                  "type" => "FeatureCollection",
                  "features" => array($feature_copy)
                );

                if($feature->geometry->type == 'Point') {
                  $marker_count = $marker_count + 1;

                  $any_true_rules = false;
                  foreach($import_json->point as $condition) {
                    $rule_true = check_conditions($condition, $feature);
                    if($rule_true) {
                      $any_true_rules = true;
                      $featureName = get_post_title($marker_count, $condition, $feature);
                      if(isset($condition->template)) {
                        $new_shape = post_duplication($condition->template, $featureName);
                      } else {
                        $new_shape = create_location($featureName, $category_id);
                      }
                    }
                  }
                  if(!$any_true_rules) { // Still create a default feature anyway
                    $new_shape = create_location('Point ' . $marker_count, $category_id);
                  }
                  if($category_id !== "") {
                    wp_set_post_terms($new_shape, array($category_id), 'wp-map-category');
                  }

                  update_fields_from_json($import_json->point, $feature, $new_shape);
                  set_property_fields($feature, $new_shape);
                  update_field('location', json_encode($feature_geojson), $new_shape);
                }
                if($feature->geometry->type == 'Polygon' || $feature->geometry->type == 'MultiPolygon' ) {
                  $poly_count = $poly_count + 1;

                  $any_true_rules = false;
                  foreach($import_json->polygon as $condition) {
                    $rule_true = check_conditions($condition, $feature);
                    if($rule_true) {
                      $any_true_rules = true;
                      $featureName = get_post_title($poly_count, $condition, $feature);
                      if(isset($condition->template)) {
                        $new_shape = post_duplication($condition->template, $featureName);
                      } else {
                        $new_shape = create_polygon($featureName, $category_id);
                      }
                    }
                  }
                  if(!$any_true_rules) { // Still create a default feature anyway
                    $new_shape = create_polygon('Polygon ' . $poly_count, $category_id);
                  }
                  if($category_id !== "") {
                    wp_set_post_terms($new_shape, array($category_id), 'wp-map-category');
                  }

                  update_fields_from_json($import_json->polygon, $feature, $new_shape);
                  set_property_fields($feature, $new_shape);
                  update_field('polygon', json_encode($feature_geojson), $new_shape);
                }
                if($feature->geometry->type == 'LineString' || $feature->geometry->type == 'MultiLineString' ) {
                  $line_count = $line_count + 1;

                  $any_true_rules = false;
                  foreach($import_json->line as $condition) {
                    $rule_true = check_conditions($condition, $feature);
                    if($rule_true) {
                      $any_true_rules = true;
                      $featureName = get_post_title($line_count, $condition, $feature);
                      if(isset($condition->template)) {
                        $new_shape = post_duplication($condition->template, $featureName);
                      } else {
                        $new_shape = create_line($featureName, $category_id);
                      }
                    }
                  }
                  if(!$any_true_rules) { // Still create a default feature anyway
                    $new_shape = create_line('Line ' . $line_count, $category_id);
                  }
                  if($category_id !== "") {
                    wp_set_post_terms($new_shape, array($category_id), 'wp-map-category');
                  }

                  update_fields_from_json($import_json->line, $feature, $new_shape);
                  set_property_fields($feature, $new_shape);
                  update_field('line', json_encode($feature_geojson), $new_shape);
                }

              }
            }

            wp_defer_term_counting( false );
            wp_defer_comment_counting( false );
            $wpdb->query( 'COMMIT;' );
            $wpdb->query( 'SET autocommit = 1;' );

            ob_get_clean();

            return array(
              // "test" => $test_return,
              "count" => $marker_count + $poly_count + $line_count
            );
        }

        function set_property_fields($feature, $new_shape) {
          $count = 0;
          foreach($feature->properties as $property=>$value) {
            carbon_set_post_meta( $new_shape, 'mapster_custom_properties['. $count .']/property_name', $property );
            carbon_set_post_meta( $new_shape, 'mapster_custom_properties['. $count .']/property_value', $value );
            $count = $count + 1;
          }
        }

        function create_location($featureName, $category_id) {
          $new_shape = wp_insert_post(array(
            'post_type' => 'mapster-wp-location',
            'post_status' => 'publish',
            'post_title' => $featureName
          ));
          if($category_id !== "") {
            wp_set_post_terms($new_shape, array($category_id), 'wp-map-category');
          }
          mapster_setDefaults(acf_get_fields('group_6163732e0426e'), $new_shape);
          mapster_setDefaults(acf_get_fields('group_6163d357655f4'), $new_shape);
          mapster_update_wpml_post(false, $new_shape, 'mapster-wp-location');
          return $new_shape;
        }

        function create_polygon($featureName, $category_id) {
          $new_shape = wp_insert_post(array(
            'post_type' => 'mapster-wp-polygon',
            'post_status' => 'publish',
            'post_title' => $featureName
          ));
          if($category_id !== "") {
            wp_set_post_terms($new_shape, array($category_id), 'wp-map-category');
          }
          mapster_setDefaults(acf_get_fields('group_616379566202f'), $new_shape);
          mapster_setDefaults(acf_get_fields('group_6163d357655f4'), $new_shape);
          mapster_update_wpml_post(false, $new_shape, 'mapster-wp-polygon');
          return $new_shape;
        }

        function create_line($featureName, $category_id) {
          $new_shape = wp_insert_post(array(
            'post_type' => 'mapster-wp-line',
            'post_status' => 'publish',
            'post_title' => $featureName
          ));
          if($category_id !== "") {
            wp_set_post_terms($new_shape, array($category_id), 'wp-map-category');
          }
          mapster_setDefaults(acf_get_fields('group_616377d62836b'), $new_shape);
          mapster_setDefaults(acf_get_fields('group_6163d357655f4'), $new_shape);
          mapster_update_wpml_post(false, $new_shape, 'mapster-wp-line');
          return $new_shape;
        }

        function get_post_title($count, $condition, $feature) {
          $featureName = $feature->geometry->type . ' ' . $count;
          if($condition->title_property) {
            $featureName = $feature->properties->{$condition->title_property};
          }
          if($condition->title_direct) {
            $featureName = $condition->title_direct;
          }
          return $featureName;
        }

        function update_fields_from_json($shape_conditions, $feature, $new_shape) {
          foreach($shape_conditions as $condition) {
            $rule_true = check_conditions($condition, $feature);
            if($rule_true) {
              set_values($condition->style_properties, $feature, $new_shape);
              set_values($condition->style_values, $feature, $new_shape, 'direct');
              set_values($condition->popup_properties, $feature, $new_shape);
              set_values($condition->popup_values, $feature, $new_shape, 'direct');
            }
          }
        }

        function check_conditions($condition, $feature) {
          $rule_true = true;
          foreach($condition->rules as $rule) {
            if($rule->value !== 'all' && $feature->properties->{$rule->property} !== $rule->value) {
              $rule_true = false;
            }
          }
          return $rule_true;
        }

        function set_values($loopable, $feature, $new_shape, $directOrNot = false) {
          if(isset($loopable)) {
            foreach($loopable as $field_name=>$value) {
              if(!empty($value)) {
                update_field($field_name, $directOrNot ? $value : $feature->properties->{$value}, $new_shape);
              }
            }
          }
        }

        function post_duplication($post_id, $featureName) {
          $old_post = get_post($post_id);
      		$meta_data = get_post_meta($post_id);

          $new_post = array(
        		'post_author'           => $old_post->post_author,
        		'post_content'          => $old_post->post_content,
        		'post_title'            => $featureName,
        		'post_excerpt'          => $old_post->post_excerpt,
        		'post_status'           => $old_post->post_status,
        		'comment_status'        => $old_post->comment_status,
        		'ping_status'           => $old_post->ping_status,
        		'post_password'         => $old_post->post_password,
        		'to_ping'               => $old_post->to_ping,
        		'pinged'                => $old_post->pinged,
        		'post_content_filtered' => $old_post->post_content_filtered,
        		'post_parent'           => $old_post->post_parent,
        		'menu_order'            => $old_post->menu_order,
        		'post_type'             => $old_post->post_type,
        		'post_mime_type'        => $old_post->post_mime_type
          );

          $new_post_id = wp_insert_post($new_post);
          if(mapster_can_be_looped($meta_data)) {
        		foreach($meta_data as $meta_key => $meta_value) {
        			update_post_meta($new_post_id, $meta_key, maybe_unserialize($meta_value[0]));
        		}
          }
          mapster_update_wpml_post($post_id, $new_post_id, $old_post->post_type);
      		return $new_post_id;
        }

    }

    public function mapster_wp_maps_email_notify() {
        register_rest_route('mapster-wp-maps', 'send-email', array(
            'methods'   => 'POST',
            'callback'  => 'mapster_wp_maps_email_notification',
            'permission_callback' => function(){
                return true; // open to public
            },
        ));

        function mapster_wp_maps_email_notification($request) {

          $body = $request->get_body();
          $decoded_body = json_decode($body);
          $users_to_notify = $decoded_body->users;
          $active_filters = $decoded_body->active_filters;

          foreach($users_to_notify as $user_id) {
             $user_info = get_userdata($user_id);
             $to = $user_info->user_email;
             $subject = "Data Downloaded from " . get_bloginfo('name');
             $body = "A user downloaded data from your map at " . current_time('d/m/y H:i:s') . ". The active filters were " . implode(",", $active_filters) . ".";
             // $headers = "Content-Type: text/html; charset=UTF-8";
             $mailResult = wp_mail( $to, $subject, $body );
          }

          return array();
        }
    }

    public function mapster_wp_maps_frontend_search() {
        register_rest_route('mapster-wp-maps', 'search-features', array(
            'methods'   => 'GET',
            'callback'  => 'mapster_wp_maps_search_features',
            'permission_callback' => function(){
                return true; // open to public
            },
        ));

        function mapster_wp_maps_search_features($request) {
          global $wpdb;

          $response = array(
            'results' => array(),
            'total' => ''
          );

          $query = strtoupper($request->get_param( 'query' ));
          $feature_types = $request->get_param( 'feature_types' );
          $page = $request->get_param( 'page' );
          $post_types = explode(',', $feature_types);
          array_walk($post_types, function(&$value, $key) {
            $value = "mapster-wp-" . $value;
          });
          $post_types_to_fetch = "";
          if(count($post_types) == 1) {
            $post_types_to_fetch = "post_type = '" . $post_types[0] ."'";
          } else {
            foreach($post_types as $key=>$type) {
              if($key == 0) {
                $post_types_to_fetch = "(post_type = '" . $type ."'";
              } else {
                $post_types_to_fetch .= " OR post_type = '" . $type ."'";
              }
              if($key == count($post_types) - 1) {
                $post_types_to_fetch .= ")";
              }
            }
          }

          $keyword = '%' . $wpdb->esc_like( $query ) . '%';
          $post_meta = $wpdb->get_col($wpdb->prepare("
                SELECT DISTINCT post_id FROM {$wpdb->postmeta}
                WHERE UPPER(meta_value) LIKE %s
          ", $keyword));
          $post_search = $wpdb->get_col($wpdb->prepare("
                SELECT DISTINCT ID FROM {$wpdb->posts}
                WHERE ({$post_types_to_fetch}
                AND UPPER(post_title) LIKE %s)
                OR ({$post_types_to_fetch}
                AND UPPER(post_content) LIKE %s)
          ", $keyword, $keyword));
          $post_ids = array_merge( $post_meta, $post_search );
          // Query arguments
          if(count($post_ids) > 0) {
            $args = array(
                'post_type'   => $post_types,
                'post_status' => 'publish',
                'post__in'    => $post_ids,
                'posts_per_page' => 10,
                'paged' => $page
            );
            $query = new WP_Query( $args );
            $response['total'] = $query->found_posts;
            if ( $query->have_posts() ): while ( $query->have_posts() ) : $query->the_post();
              array_push($response['results'], array(
                'title' => get_the_title(),
                'link' => get_the_permalink(),
                'content' => get_the_content(),
                'excerpt' => get_the_excerpt()
              ));
            endwhile; endif;
          }

          ob_get_clean();

          return $response;
        }
    }
 }

?>
