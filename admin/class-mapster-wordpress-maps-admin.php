<?php

/**
 * The admin-specific functionality of the plugin.
 *
 * @link       https://mapster.me
 * @since      1.0.0
 *
 * @package    Mapster_Wordpress_Maps
 * @subpackage Mapster_Wordpress_Maps/admin
 */

/**
 * The admin-specific functionality of the plugin.
 *
 * Defines the plugin name, version, and two examples hooks for how to
 * enqueue the admin-specific stylesheet and JavaScript.
 *
 * @package    Mapster_Wordpress_Maps
 * @subpackage Mapster_Wordpress_Maps/admin
 * @author     Mapster Technology Inc <hello@mapster.me>
 */
class Mapster_Wordpress_Maps_Admin {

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
	 * @param      string    $plugin_name       The name of this plugin.
	 * @param      string    $version    The version of this plugin.
	 */
	public function __construct( $plugin_name, $version ) {

		$this->plugin_name = $plugin_name;
		$this->version = $version;

	}

	/**
	 * Register the stylesheets for the admin area.
	 *
	 * @since    1.0.0
	 */
	public function enqueue_styles($hook_suffix) {

    if( in_array($hook_suffix, array('toplevel_page_mapster-wordpress-maps') ) ) {
				$filename_css = "main.fa5fa849.css";
				$react_css_to_load = plugin_dir_url( __FILE__ ) . 'mapster-mapmaker/' . $filename_css;
				wp_enqueue_style( 'mapster-wordpress-maps-react', $react_css_to_load, array(), $this->version, 'all' );
		}

		wp_enqueue_style( $this->plugin_name, plugin_dir_url( __FILE__ ) . 'css/mapster-wordpress-maps-admin.css', array(), $this->version, 'all' );

	}

	/**
	 * Register the JavaScript for the admin area.
	 *
	 * @since    1.0.0
	 */
	public function enqueue_scripts( $hook_suffix ) {

    if( in_array($hook_suffix, array('toplevel_page_mapster-wordpress-maps') ) ) {

				$filename_js = "main.230c96d9.js";
				$react_js_to_load = plugin_dir_url( __FILE__ ) . 'mapster-mapmaker/' . $filename_js;
				wp_register_script('mapster-wordpress-maps-react', $react_js_to_load, '', $this->version, true);
				wp_localize_script('mapster-wordpress-maps-react', 'params', array(
						'nonce' => wp_create_nonce('wp_rest'),
						'api' => get_rest_url() . 'mapster-wp-maps',
						'plugin_url' => plugins_url('mapster-wp-maps'),
						'mapbox_access_token' => get_option( 'mapbox_access_token' )
				));
				wp_enqueue_script( 'mapster-wordpress-maps-react' );

    } else {
			wp_enqueue_script( $this->plugin_name, plugin_dir_url( __FILE__ ) . '/js/mapster-wordpress-maps-admin.js', array('jquery'), mt_rand(10,1000), 'all' );
		}

	}

	/**
	 * Create Mapster Wordpress Maps post type
	 *
	 * @since    1.0.0
	 */
	public function create_mapster_wp_maps_post_type()
	{
			register_post_type('mapster-wp-maps',
					array(
							'labels' => array(
									'name' => 'Maps',
									'menu_name' => 'Maps',
									'singular_name' => 'Map',
									'add_new' => 'Add New',
									'add_new_item' => 'Add New Map',
									'edit' => 'Edit',
									'edit_item' => 'Edit Map',
									'new_item' => 'New Map',
									'view' => 'View',
									'view_item' => 'View Map',
									'search_items' => 'Search Map',
									'not_found' => 'No Map found',
									'not_found_in_trash' => 'No Map found in Trash',
									'parent' => 'Parent Map',
							),
							'public' => true,
        		  "publicly_queryable"  => true,
		   				'exclude_from_search' => false,
							'show_in_rest' => true,
							'menu_position' => 15,
							'supports' => array('title'),
							'taxonomies' => array(''),
							'has_archive' => true,
					)
			);
	}

	/**
	 * Register default options
	 *
	 * @since    1.0.0
	 */
	public function add_mapster_wp_maps_default_options( ) {
			// Create default option
			if(!get_option( 'mapbox_access_token' )) {
				update_option( 'mapbox_access_token', '' );
			}
	}

	/**
	 * Create backend menu
	 *
	 * @since    1.0.0
	 */
	public function mapster_wp_maps_settings_menu()
	{
			add_menu_page('WP Maps', 'WP Maps', 'manage_options', 'mapster-wordpress-maps', function () {
					include 'partials/mapster-wordpress-maps-react.php';
			});
			add_submenu_page('mapster-wordpress-maps', 'WP Maps', 'WP Maps', 'manage_options', 'mapster-wordpress-maps');
			add_submenu_page('mapster-wordpress-maps', 'Settings', 'Settings', 'manage_options', 'wordpress-maps-settings', function () {
					include 'partials/mapster-wordpress-maps-settings.php';
			});
	}

}
