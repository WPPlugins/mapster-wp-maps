<?php
  acf_form_head();
  get_header();

  $plugin_i18n = new Mapster_Wordpress_Maps_i18n();
  $translation_strings = $plugin_i18n->get_mapster_strings()['submission'];

  /* Start the Loop */
  while ( have_posts() ) :
  	the_post();
?>

<article id="post-<?php the_ID(); ?>" <?php post_class(); ?>>
  <header class="entry-header alignwide">
    <?php the_title( '<h1 class="entry-title">', '</h1>' ); ?>
  </header>
	<div class="entry-content">
    <?php the_content(); ?>

    <?php
			  $settings_page_id = get_option('mapster_settings_page');
				if($settings_page_id) {
					$create_permissions = get_field('pro_user_submission_options_submit_permissions', $settings_page_id);
					$edit_permissions = get_field('pro_user_submission_options_edit_permissions', $settings_page_id);
					$editable_features = get_field('pro_user_submission_options_editable_features', $settings_page_id);

          $permission_allowed = false;

          if(isset($_GET['post_id'])) {
            if($editable_features === 'all' || $editable_features === 'user-created' && get_post_meta($_GET['post_id'], 'mapster_user_edited', true) === '1') {
              if($edit_permissions == 'public' ||
                ($edit_permissions == 'private' && is_user_logged_in()) ||
                ($edit_permissions == 'admin' && is_user_logged_in() && current_user_can('administrator')) ||
                ($edit_permissions == 'creator' && is_user_logged_in() && get_current_user_id() == the_author_meta( 'ID' ))) {
                  $permission_allowed = true;
                }
            }
          } else {
            if($create_permissions == 'public' ||
              ($create_permissions == 'private' && is_user_logged_in()) ||
              ($create_permissions == 'admin' && is_user_logged_in() && current_user_can('administrator'))) {
                $permission_allowed = true;
              }
          }

          if($permission_allowed) {
        		$latitude = get_field("map_settings_latitude");
        		$longitude = get_field("map_settings_longitude");
        		$zoom = get_field("map_settings_zoom");
        		$feature_type = get_field("feature_type");
        		$mark_as_category = get_field("preset_category");
        		$post_template = get_field("post_template");
        		$publish = get_field("publish_immediately");
            $submission_text = get_field("post-submission_text");
            if(is_null($submission_text)) {
              $latitude = 0;
              $longitude = 0;
              $zoom = 2;
              $feature_type = "location-marker";
              $mark_as_category = null;
              $post_template = false;
              $publish = false;
              $submission_text = "Thanks for your submission! We are reviewing your post.";
            }

            $splitFeatureType = explode('-', $feature_type);

        		acf_form(array(
        			'post_id' => isset($_GET['post_id']) ? $_GET['post_id'] : "new_post",
        			'post_title' => true,
        			'post_content' => true,
        			'new_post' => array(
        				'post_type' => 'mapster-wp-' . $splitFeatureType[0],
        				'post_status' => $publish ? "publish" : "draft",
        				'tax_input' => array(
        					'wp-map-category' => $mark_as_category
        				)
        			),
              'form_attributes' => array(
                'template_id' => $post_template ? $post_template : "0"
              ),
              'return' => '?post_id=%post_id%&updated=true',
              'submit_value' => isset($_GET['post_id']) ? "Update" : "Create",
              'updated_message' => $submission_text
        		));
          } else {
            echo '<p>' . $translation_strings["No Permissions"] . '</p>';
          }

        }

    ?>

 		<div>
			<div class='mapster-front-submission-options'
				data-center='[<?php echo $longitude.",".$latitude; ?>]'
				data-zoom='<?php echo $zoom; ?>'
        data-feature_type='<?php echo $feature_type; ?>'
				data-category='<?php echo $mark_as_category; ?>'
			></div>
		</div>

  </div>
</article>

<?php
	// If comments are open or there is at least one comment, load up the comment template.
	if ( comments_open() || get_comments_number() ) {
		comments_template();
	}
endwhile; // End of the loop.

get_footer(); ?>
