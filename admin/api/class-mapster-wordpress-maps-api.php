<?php
  class Mapster_Wordpress_Maps_Admin_API {

    // public function mapster_wp_maps_get_template_map() {
    //     register_rest_route('mapster-wp-maps', 'template-map', array(
    //         'methods'   => 'GET',
    //         'callback'  => 'mapster_wp_maps_get_template',
    //         'permission_callback' => function(){
    //             return true; // open to public
    //         },
    //     ));
    //
    //     function mapster_wp_maps_get_template($params) {
    //       $map_template = array(
    //         "id" => null,
    //         "lines" => array(getTemplate('line')),
    //         "locations" => array(getTemplate('location')),
    //         "map" => getTemplate('map'),
    //         "polygons" => array(getTemplate('polygon'))
    //       );
    //
    //       ob_get_clean();
    //
    //       return $map_template;
    //     }
    // }

    public function mapster_wp_maps_get_all_features() {
        register_rest_route('mapster-wp-maps', 'features', array(
            'methods'   => 'GET',
            'callback'  => 'mapster_wp_maps_get_features',
            'permission_callback' => function(){
                return true; // open to public
            },
        ));

        function mapster_wp_maps_get_features($params) {

            $response = array();
            $idsArray = json_decode($params['ids']);
            foreach($idsArray as $id) {
              $thisResponse = getOnlyValues($id);
              array_push($response, $thisResponse);
            }

            ob_get_clean();

            return $response;
        }
    }

    public function mapster_wp_maps_get_single_feature() {
        register_rest_route('mapster-wp-maps', 'feature', array(
            'methods'   => 'GET',
            'callback'  => 'mapster_wp_maps_get_feature',
            'permission_callback' => function(){
                return true; // open to public
            },
        ));

        function mapster_wp_maps_get_feature($params) {

            $post_id = intval($params['id']);
            $thisResponse = getOnlyValues($post_id);

            ob_get_clean();

            return $thisResponse;
        }
    }

    public function mapster_wp_maps_get_map() {
        register_rest_route('mapster-wp-maps', 'map', array(
            'methods'   => 'GET',
            'callback'  => 'mapster_wp_maps_get_single_map',
            'permission_callback' => function(){
                return true; // open to public
            },
        ));

        function mapster_wp_maps_get_single_map($params) {

            $post_id = intval($params['id']);
            $acf_data = get_field_objects($post_id);
            $minimized_data = array();
            foreach($acf_data as $key=>$data) {
              $minimized_data[$key] = $data['value'];
            }
            $minimized_location_data = array();
            foreach($minimized_data['locations'] as $location) {
              array_push($minimized_location_data, getOnlyValues($location->ID));
            }
            $minimized_line_data = array();
            foreach($minimized_data['lines'] as $line) {
              array_push($minimized_line_data, getOnlyValues($line->ID));
            }

            $minimized_polygon_data = array();
            foreach($minimized_data['polygons'] as $polygon) {
              array_push($minimized_polygon_data, getOnlyValues($polygon->ID));
            }

            unset($minimized_data['locations']);
            unset($minimized_data['lines']);
            unset($minimized_data['polygons']);

            ob_get_clean();

            return array(
              'id' => $post_id,
              'map' => remakeUsingTemplate($minimized_data, 'map'),
              'locations' => remakeUsingTemplate($minimized_location_data, 'location'),
              'lines' => remakeUsingTemplate($minimized_line_data, 'line'),
              'polygons' => remakeUsingTemplate($minimized_polygon_data, 'polygon')
            );
        }
    }
}

// Using default ACF values to make the object
// Therefore not worrying about undefined values that are newly added
function remakeUsingTemplate($data, $type) {
  $toReturn = array();
  $template = getTemplate($type);
  if($type == 'map') {
    $toReturn = replaceValueOrNot($template, $data);
  } else {
    foreach($data as $feature) {
      array_push($toReturn, replaceValueOrNot($template, $feature));
    }
  }
  return $toReturn;
}

function replaceValueOrNot($template, $data) {
  $toReturn = array();
  foreach($template as $key=>$field) {
    if(!isset($data[$key])) {
      $toReturn[$key] = $field;
    } else {
      if(is_array($field)) {
        $toReturn[$key] = replaceValueOrNot($field, $data[$key]);
      } else {
        $toReturn[$key] = $data[$key];
      }
    }
  }
  return $toReturn;
}

function getTemplate($type) {
  if($type == 'map') {
    return arrange_fields(acf_get_fields('group_61636c62b003e'), false);
  } elseif($type == 'line') {
    return arrange_fields(acf_get_fields('group_616377d62836b'), true);
  } elseif($type == 'location') {
    return arrange_fields(acf_get_fields('group_6163732e0426e'), true);
  } elseif($type == 'polygon') {
    return arrange_fields(acf_get_fields('group_616379566202f'), true);
  }
}

// Organizing responses to have minimal output
function returnPopupData($popup_id) {
  $single_popup_style_data = array();
  $popup_style_data = get_field_objects($popup_id);
  foreach($popup_style_data as $key=>$data) {
    $single_popup_style_data[$key] = $data['value'];
  }
  $single_popup_style_data['id'] = $popup_id;
  return $single_popup_style_data;
}

function getTermList($object_id) {
  $terms = get_the_terms($object_id, 'wp-map-category');
  $termsToReturn = array();
  foreach($terms as $term) {
    $thisTerm = array(
      "id" => $term->term_id,
      "name" => $term->name,
      "color" => get_field("color", 'wp-map-category_' . $term->term_id),
      "icon" => get_field("icon", 'wp-map-category_' . $term->term_id),
      "parent" => $term->parent
    );
    array_push($termsToReturn, $thisTerm);
  }
  return $termsToReturn;
}

function getOnlyValues($object_id) {
  $field_object_data = get_field_objects($object_id);
  $single_feature_data = array(
    "id" => $object_id,
    "permalink" => get_permalink($object_id),
    "title" => get_the_title($object_id),
    "content" => get_the_content($object_id),
    "categories" => getTermList($object_id),
    "data" => array()
  );

  foreach($field_object_data as $key=>$data) {
    $single_feature_data['data'][$key] = $data['value'];

    if($key == 'popup_style') {
      if($single_feature_data['data'][$key]->ID) {
        $single_feature_data['data'][$key] = returnPopupData($single_feature_data['data'][$key]->ID);
      }
    }

    if($key == 'popup') {
      $single_feature_data['data'][$key]['permalink'] = get_permalink($object_id);
      if($single_feature_data['data'][$key]['featured_image']) {
        $newImageData = array();
        $newImageData['id'] = $single_feature_data['data'][$key]['featured_image']['id'];
        $newImageData['url'] = $single_feature_data['data'][$key]['featured_image']['url'];
        $single_feature_data['data'][$key]['featured_image'] = $newImageData;
      }
    }

    if($key === 'icon') {
      $newImageData = array();
      $newImageData['id'] = $single_feature_data['data'][$key]['icon_properties']['icon-image']['id'];
      $newImageData['url'] = $single_feature_data['data'][$key]['icon_properties']['icon-image']['url'];
      $single_feature_data['data'][$key]['icon_properties']['icon-image'] = $newImageData;
    }
  }
  return $single_feature_data;
}

// Organizing template fields
function arrange_fields($field_group, $isFeature) {
  $toReturn = array();
  if($isFeature) {
    $toReturn['permalink'] = false;
    $toReturn['title'] = false;
    $toReturn['content'] = false;
    $toReturn['categories'] = false;
    $toReturn['id'] = false;
    $toReturn['data'] = false;
    foreach($field_group as $field) {
      if($field['name'] !== "") {
        $toReturn['data'][$field['name']] = arrange_sub_fields($field);
      }
    }
    // Get popup stuff too
    $popup_fields = acf_get_fields('group_6163d357655f4');
    foreach($popup_fields as $field) {
      $toReturn['data'][$field['name']] = arrange_sub_fields($field);
    }
    $toReturn['data']['popup']['permalink'] = false;
  } else {
    foreach($field_group as $field) {
      if($field['name'] !== "") {
        $toReturn[$field['name']] = arrange_sub_fields($field);
      }
    }
  }
  return $toReturn;
}

function arrange_sub_fields($field) {
  $toReturn = array();
  if(isset($field['sub_fields'])) {
    foreach($field['sub_fields'] as $sub_field) {
      $toReturn[$sub_field['name']] = arrange_sub_fields($sub_field);
    }
    return $toReturn;
  } else {
    // Handler for true/false
    if($field['type'] == 'true_false') {
      return $field['default_value'] == 0 ? false : true;
    } else {
      if(!isset($field['default_value'])) {
        return null;
      } else {
        return $field['default_value'];
      }
    }
  }
}

?>
