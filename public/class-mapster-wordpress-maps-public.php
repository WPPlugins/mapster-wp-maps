<?php

/**
 * The public-facing functionality of the plugin.
 *
 * @link       https://mapster.me
 * @since      1.0.0
 *
 * @package    Mapster_Wordpress_Maps
 * @subpackage Mapster_Wordpress_Maps/public
 */

/**
 * The public-facing functionality of the plugin.
 *
 * Defines the plugin name, version, and two examples hooks for how to
 * enqueue the public-facing stylesheet and JavaScript.
 *
 * @package    Mapster_Wordpress_Maps
 * @subpackage Mapster_Wordpress_Maps/public
 * @author     Mapster Technology Inc <hello@mapster.me>
 */
class Mapster_Wordpress_Maps_Public {

	/**
	 * The ID of this plugin.
	 *
	 * @since    1.0.0
	 * @access   private
	 * @var      string    $plugin_name    The ID of this plugin.
	 */
	private $plugin_name;

	/**
	 * The version of this plugin.
	 *
	 * @since    1.0.0
	 * @access   private
	 * @var      string    $version    The current version of this plugin.
	 */
	private $version;

	/**
	 * Initialize the class and set its properties.
	 *
	 * @since    1.0.0
	 * @param      string    $plugin_name       The name of the plugin.
	 * @param      string    $version    The version of this plugin.
	 */
	public function __construct( $plugin_name, $version ) {

		$this->plugin_name = $plugin_name;
		$this->version = $version;

	}

	/**
	 * Register the stylesheets for the public-facing side of the site.
	 *
	 * @since    1.0.0
	 */
	public function enqueue_styles() {
			wp_enqueue_style('dashicons');
			wp_register_style('mapster_map_mapbox_css', plugin_dir_url( __FILE__ ) . "../admin/css/vendor/mapbox-gl-2.8.2.css", array(), $this->version);
			wp_register_style('mapster_map_maplibre_css', plugin_dir_url( __FILE__ ) . "../admin/css/vendor/maplibre-1.15.2.css", array(), $this->version);
			wp_register_style('mapster_map_directions_css', plugin_dir_url( __FILE__ ) . "../admin/css/vendor/directions.css", array(), $this->version);
			wp_register_style('mapster_map_geocoder_css', plugin_dir_url( __FILE__ ) . "../admin/css/vendor/mapbox-gl-geocoder-4.7.2.css", array(), $this->version);
			wp_register_style('mapster_map_geosearch_css', plugin_dir_url( __FILE__ ) . "../admin/css/vendor/leaflet-geosearch-3.0.5.css", array(), $this->version);
			wp_register_style($this->plugin_name, plugin_dir_url( __FILE__ ) . '../admin/css/mapster-wordpress-maps.css', array(), $this->version, 'all' );
			wp_register_style('mapster_map_public_css', plugin_dir_url( __FILE__ ) . 'css/mapster-wordpress-maps-public.css', array(), $this->version, 'all' );
			wp_register_style('mapster_map_draw_css', plugin_dir_url( __FILE__ ) . "../admin/css/vendor/mapbox-gl-draw-1.3.0.css", array(), $this->version);

		  if ( mwm_fs()->is__premium_only() ) {
				$this->enqueue_pro_styles__premium_only();
			}
	}

	/**
	 * Register the stylesheets for the public area (pro).
	 *
	 * @since    1.0.0
	 */
	public function enqueue_pro_styles__premium_only() {

		global $post;

		$settings_page_id = get_option('mapster_settings_page');
		if($settings_page_id) {
		 $store_locator = get_field('pro_mwm_store_locator', $settings_page_id);
		 $user_submission = get_field('pro_mwm_user_submission', $settings_page_id);
		}

		if($store_locator) {
			wp_enqueue_style( 'mapster_map_store_locator', plugin_dir_url( __FILE__ ) . '../admin/css/pro/mapster-wordpress-maps-pro-store-locator.css', array(), $this->version, 'all' );
		}

	  if($user_submission) {
		  if(is_page_template('mapster-submission-template.php')) {
				wp_enqueue_style('mapster_map_field_maplibre_css', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/css/maplibre-1.15.2.css", array('acf-input'), $this->version);

				$freeOrMapbox = "free";
				if(get_field('geocoder', $post->ID) == 'mapbox-geocoder' && get_field('access_token', $post->ID) !== "") {
				  $freeOrMapbox = 'mapbox';
				}
				if($freeOrMapbox == 'free') {
					wp_enqueue_style('mapster_map_field_geosearch_css', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/css/leaflet-geosearch-3.0.5.css", array('mapster_map_field_maplibre_css'), $this->version);
				} else {
					wp_enqueue_style('mapster_map_field_geosearch_css', plugin_dir_url( __FILE__ ) . '../admin/css/vendor/mapbox-gl-geocoder-4.7.2.css', array('mapster_map_field_maplibre_css'), $this->version);
				}

				wp_enqueue_style('mapster_map_field_maplibre_draw_css', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/css/mapbox-gl-draw.css", array('mapster_map_field_geosearch_css'), $this->version);
				wp_enqueue_style('mapster_map_field_css', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/css/input.css", array('mapster_map_field_maplibre_draw_css'), $this->version);
				wp_enqueue_style('mapster_map_public_css', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/css/input.css", array('mapster_map_field_maplibre_draw_css'), $this->version);
			}
		}
	}

	/**
	 * Register the JavaScript for the public-facing side of the site.
	 *
	 * @since    1.0.0
	 */
	public function enqueue_scripts() {
		if ( mwm_fs()->is__premium_only() ) {
			$this->enqueue_pro_scripts__premium_only();
		}
	}

	/**
	 * Register the stylesheets for the admin area (pro).
	 *
	 * @since    1.0.0
	 */
	public function enqueue_pro_scripts__premium_only() {

		 global $post;

		 $settings_page_id = get_option('mapster_settings_page');
		 if($settings_page_id) {
			 $store_locator = get_field('pro_mwm_store_locator', $settings_page_id);
			 $user_submission = get_field('pro_mwm_user_submission', $settings_page_id);
		 }

 		 if($user_submission) {

			 if(is_page_template('mapster-submission-template.php')) {
				 wp_enqueue_script('mapster_map_field_turf_js', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/js/turf.js", array('acf-input'), $this->version);
				 wp_enqueue_script('mapster_map_field_maplibre_js', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/js/maplibre-1.15.2.js", array('mapster_map_field_turf_js'), $this->version);
				 wp_enqueue_script('mapster_map_field_mapbox_draw_js', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/js/mapbox-gl-draw.js", array('mapster_map_field_maplibre_js'), $this->version);

			 	 $freeOrMapbox = "free";
			 	 if(get_field('geocoder', $post->ID) == 'mapbox-geocoder' && get_field('access_token', $post->ID) !== "") {
			 		 $freeOrMapbox = 'mapbox';
			 	 }
				 if($freeOrMapbox == 'free') {
					 wp_enqueue_script('mapster_map_field_geosearch_js', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/js/leaflet-geosearch-3.0.5.js", array('mapster_map_field_mapbox_draw_js'), $this->version);
				 } else if($freeOrMapbox == 'mapbox') {
 					 wp_enqueue_script('mapster_map_field_geosearch_js', plugin_dir_url( __FILE__ ) . '../admin/js/vendor/mapbox-gl-geocoder-4.7.2.js', array('mapster_map_field_mapbox_draw_js'), $this->version);
 				 }

				 wp_enqueue_script('mapster_map_field_geojsonhint_js', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/js/geojsonhint.js", array('mapster_map_field_mapbox_draw_js'), $this->version);
				 wp_enqueue_script('mapster_mapbox_field_js', plugin_dir_url( __FILE__ ) . "../includes/acf-mapster-map/assets/js/input.js", array('mapster_map_field_geojsonhint_js'), $this->version);
				 wp_enqueue_script('mapster_user_submission_frontend', plugin_dir_url( __FILE__ ) . 'js/pro/mapster-wordpress-maps-pro-user-submission.js', array( 'jquery' ), $this->version, true );
			 }

		 }
	}

	/**
	 * Register shortcode
	 *
	 * @since    1.0.0
	 */
	public function mapster_wordpress_maps_register_shortcodes() {
		add_shortcode( 'mapster_wp_map', array( $this, 'mapster_wordpress_maps_shortcode_display') );
	  if ( mwm_fs()->is__premium_only() ) {
			if( mwm_fs()->can_use_premium_code() ) {
				add_shortcode( 'mapster_wp_map_search', array( $this, 'mapster_wordpress_maps_search_shortcode_display__premium_only') );
			}
		}
	}

	/**
	 * Add shortcode to Map type content
	 *
	 * @since    1.0.0
	 */
	public function mapster_wordpress_maps_output_shortcode( $content ) {
		if( is_singular('mapster-wp-map') ) {
			$output_shortcode = do_shortcode( '[mapster_wp_map id="' . get_the_ID() . '"]' );
			$output_shortcode .= $content;
			return $output_shortcode;
		} else if(is_singular('mapster-wp-location') || is_singular('mapster-wp-line') || is_singular('mapster-wp-polygon')) {
			if(get_field('field_626492dbed193', get_the_ID(), true) && get_field('field_6264930aed194', get_the_ID(), true)) {
				$output_shortcode = do_shortcode( '[mapster_wp_map id="' . get_field('field_6264930aed194', get_the_ID(), true) . '" single_feature_id="' . get_the_ID() . '"]' );
				$output_shortcode .= $content;
				return $output_shortcode;
			}
		} else {
			return $content;
		}
	}

	/**
	 * Map shortcode logic
	 *
	 * @since    1.0.0
	 */
	public function mapster_wordpress_maps_shortcode_display( $atts ) {

		// Handle script loading
		$settings_page_id = get_option('mapster_settings_page');
		$access_token = get_field('default_access_token', $settings_page_id);

		$i8ln = new Mapster_Wordpress_Maps_i18n();
		$injectedParams = array(
				'strings' => $i8ln->get_mapster_strings()['admin_js'],
				'public' => true,
				'activated' => mwm_fs()->can_use_premium_code() ? '1' : '0',
				'rest_url' => get_rest_url(),
				'directory' => plugin_dir_url( __FILE__ ),
				'mapbox_access_token' => $access_token
		);

		$map_provider = get_field('map_type', $atts['id'])['map_provider'];

		// Check for required dependencies
		$directions_enabled = get_field('directions_control', $atts['id'])['enable'];
		$geocoder_enabled = false;
		if(get_field('geocoder_control', $atts['id'])['enable'] == true) {
			$geocoder_enabled = true;
		};
		if(get_field('filter', $atts['id'])['custom_search_filter']['enable'] == true) {
			$geocoder_enabled = true;
		};
		if(get_field('filter', $atts['id'])['filter_dropdown']['enable'] == true) {
			$geocoder_enabled = true;
		};

		$last_dependency = 'jquery';
		if($map_provider === 'maplibre') {
			wp_enqueue_script('mapster_map_'.$map_provider, plugin_dir_url( __FILE__ ) . "../admin/js/vendor/maplibre-1.15.2.js", array($last_dependency), $this->version);
			$last_dependency = 'mapster_map_'.$map_provider;
		}
		if($map_provider === 'mapbox') {
			wp_enqueue_script('mapster_map_'.$map_provider, plugin_dir_url( __FILE__ ) . "../admin/js/vendor/mapbox-gl-2.8.2.js", array($last_dependency), $this->version);
			$last_dependency = 'mapster_map_'.$map_provider;
		}
		wp_enqueue_script('mapster_map_turf', plugin_dir_url( __FILE__ ) . "../admin/js/vendor/custom-turf.js", array($last_dependency), $this->version);
		$last_dependency = 'mapster_map_turf';

		if($directions_enabled) {
			wp_enqueue_style( "mapster_map_directions_css" );
			wp_enqueue_script('mapster_map_directions_js', plugin_dir_url( __FILE__ ) . "../admin/js/vendor/mapbox-gl-directions-4.1.0.js", array($last_dependency), $this->version);
			$last_dependency = 'mapster_map_directions_js';
		}
		if($geocoder_enabled) {
			wp_enqueue_style( "mapster_map_geocoder_css" );
			wp_enqueue_script('mapster_map_geocoder_js', plugin_dir_url( __FILE__ ) . "../admin/js/vendor/mapbox-gl-geocoder-4.7.2.js", array($last_dependency), $this->version);
			$last_dependency = 'mapster_map_geocoder_js';
		}

		if(MAPSTER_LOCAL_TESTING) {
			wp_enqueue_script($this->plugin_name . "-DownloadControl", plugin_dir_url( __FILE__ ) . '../admin/js/dev/controls/DownloadControl.js', array($last_dependency), $this->version);
			$last_dependency = $this->plugin_name . "-DownloadControl";
			wp_enqueue_script($this->plugin_name . "-CategoryControl", plugin_dir_url( __FILE__ ) . '../admin/js/dev/controls/CategoryControl.js', array($last_dependency), $this->version);
			$last_dependency = $this->plugin_name . "-CategoryControl";
			wp_enqueue_script($this->plugin_name . "-ListControl", plugin_dir_url( __FILE__ ) . '../admin/js/dev/controls/ListControl.js', array($last_dependency), $this->version);
			$last_dependency = $this->plugin_name . "-ListControl";
			wp_enqueue_script($this->plugin_name . "-PitchToggle", plugin_dir_url( __FILE__ ) . '../admin/js/dev/controls/PitchToggle.js', array($last_dependency), $this->version);
			$last_dependency = $this->plugin_name . "-PitchToggle";
			wp_enqueue_script($this->plugin_name . "-constants", plugin_dir_url( __FILE__ ) . '../admin/js/dev/MapsterConstants.js', array($last_dependency), $this->version);
			$last_dependency = $this->plugin_name . "-constants";
			wp_enqueue_script($this->plugin_name . "-helpers", plugin_dir_url( __FILE__ ) . '../admin/js/dev/MapsterHelpers.js', array($last_dependency), $this->version);
			$last_dependency = $this->plugin_name . "-helpers";
			wp_enqueue_script($this->plugin_name . "-core", plugin_dir_url( __FILE__ ) . '../admin/js/dev/MapsterCore.js', array($last_dependency), $this->version);
			$last_dependency = $this->plugin_name . "-core";
			wp_enqueue_script($this->plugin_name . "-container", plugin_dir_url( __FILE__ ) . '../admin/js/dev/MapsterContainer.js', array($last_dependency), $this->version);
			$last_dependency = $this->plugin_name . "-container";
			wp_enqueue_script($this->plugin_name . "-map", plugin_dir_url( __FILE__ ) . '../admin/js/dev/MapsterMap.js', array($last_dependency), $this->version);
			$last_dependency = $this->plugin_name . "-map";
			wp_register_script( $this->plugin_name, plugin_dir_url( __FILE__ ) . '../admin/js/dev/MapsterLoader.js', array($last_dependency), $this->version, true);
		} else {
			wp_register_script( $this->plugin_name, plugin_dir_url( __FILE__ ) . '../admin/js/dist/mwp.js', array($last_dependency), $this->version, true);
		}
		wp_localize_script( $this->plugin_name, 'params', $injectedParams);
		wp_enqueue_script($this->plugin_name);

		wp_enqueue_style( "mapster_map_".$map_provider."_css" );
		wp_enqueue_style( $this->plugin_name );
		wp_enqueue_style( "mapster_map_public_css" );

		$single_feature_id = "";
		if(isset($atts["single_feature_id"])) {
			$single_feature_id = $atts["single_feature_id"];
		}

		return "<div class='mapster-wp-maps-container'><div class='mapster-wp-maps' data-id='" . $atts['id'] . "' data-single_feature_id='" . $single_feature_id . "' id='mapster-wp-maps-" . $atts['id'] . "'></div></div>";
	}


	/**
	 * Add edit button for Mapster post types
	 *
	 * @since    1.0.0
	 */
	function mapster_prepend_content_edit__premium_only( $content ) {
			if(get_post_type() == 'mapster-wp-location' || get_post_type() == 'mapster-wp-line' || get_post_type() == 'mapster-wp-polygon') {

			  $settings_page_id = get_option('mapster_settings_page');
				if($settings_page_id) {
					$edit_permissions = get_field('pro_user_submission_options_edit_permissions', $settings_page_id);
					if($edit_permissions == 'public' ||
					  ($edit_permissions == 'private' && is_user_logged_in()) ||
						($edit_permissions == 'admin' && is_user_logged_in() && current_user_can('administrator')) ||
						($edit_permissions == 'creator' && is_user_logged_in() && get_current_user_id() == get_the_author_meta('ID')) ) {
						  $submission_page = get_field('pro_user_submission_options_submission_page', $settings_page_id);
							if($submission_page) {
								$link = get_the_permalink($submission_page->ID);
						    $custom_content = '<div><a href="'.$link.'?post_id='.get_the_ID().'">Edit</a></div>';
						    $custom_content .= $content;
						    return $custom_content;
							} else {
								return $content;
							}
					} else {
						return $content;
					}
				}
			} else {
				return $content;
			}
	}

	/**
	 * Adding meta data to indicate user created post
	 *
	 * @since    1.0.0
	 */
	function mapster_submission_after_save_post__premium_only($form, $post_id) {
		add_post_meta($post_id, 'mapster_user_edited', true);

		// Setting template if it exists
		function recursive_field_set($all_fields, $template_id, $post_id, $field_name = "") {
		 foreach($all_fields as $field) {
			 if($field['type'] !== 'mapster-map') {
				 if($field['type'] == 'group') {
					 $new_field_name = $field_name . $field['name'] . '_';
					 recursive_field_set($field['sub_fields'], $template_id, $post_id, $new_field_name);
				 } else {
					 $field_value = get_field($field_name . $field['name'], $template_id);
					 update_field($field_name . $field['name'], $field_value, $post_id);
				 }
			 }
		 }
		}

		if(isset($form['form_attributes']['template_id']) && $form['form_attributes']['template_id'] !== '0') {
			$template_id = $form['form_attributes']['template_id'];
			if(get_post_type($post_id) == "mapster-wp-location") {
				$location_fields = acf_get_fields('group_6163732e0426e');
				recursive_field_set($location_fields, $template_id, $post_id);
			}
			if(get_post_type($post_id) == "mapster-wp-line") {
				$line_fields = acf_get_fields('group_616377d62836b');
				recursive_field_set($line_fields, $template_id, $post_id);
			}
			if(get_post_type($post_id) == "mapster-wp-polygon") {
				$polygon_fields = acf_get_fields('group_616379566202f');
				recursive_field_set($polygon_fields, $template_id, $post_id);
			}
			$popup_fields = acf_get_fields('group_6163d357655f4');
			recursive_field_set($popup_fields, $template_id, $post_id);
		}
	}

	/**
	 * Add shortcode for search functionality
	 *
	 * @since    1.0.0
	 */
 public function mapster_wordpress_maps_search_shortcode_display__premium_only( $atts ){

	 $injectedParams = array(
	 	'rest_url' => get_rest_url()
	 );

	 wp_register_script('mapster_mapbox_search_js', plugin_dir_url( __FILE__ ) . "js/pro/mapster-wordpress-maps-pro-search.js", array('jquery'), $this->version);
	 wp_localize_script('mapster_mapbox_search_js', 'params', $injectedParams);
	 wp_enqueue_script('mapster_mapbox_search_js');

	 wp_enqueue_style( 'mapster_map_public_css' );

	 return "
		 <div>
		 	<input id='mapster-search-input' type='text' placeholder='Search...' />
			<button id='mapster-search-button' data-feature_types=".$atts["feature_types"].">Search</button>
			<div id='mapster-search-loader' style='text-align:center; display: none;'>
				<div class='mapster-map-loader'>
					<svg width='38' height='38' viewBox='0 0 38 38' xmlns='http://www.w3.org/2000/svg' stroke='#333'>
						<g fill='none' fill-rule='evenodd'>
								<g transform='translate(1 1)' stroke-width='2'>
										<circle stroke-opacity='.5' cx='18' cy='18' r='18'/>
										<path d='M36 18c0-9.94-8.06-18-18-18'>
												<animateTransform
														attributeName='transform'
														type='rotate'
														from='0 18 18'
														to='360 18 18'
														dur='1s'
														repeatCount='indefinite'/>
										</path>
								</g>
						</g>
					</svg>
				</div>
			</div>
			<div class='mapster-search-results'>
				<ul></ul>
			</div>
			<div class='mapster-search-paginate'>
				<button class='mapster-search-page-next'>Next</button>
				<button class='mapster-search-page-prev'>Previous</button>
			</div>
		 </div>
	 ";
 }

}
