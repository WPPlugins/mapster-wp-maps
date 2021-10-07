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

		wp_register_style( "mapster_wordpress_maps", plugin_dir_url( __FILE__ ) . 'css/mapster-wordpress-maps-public.css', array(), $this->version, 'all' );
		wp_register_style( "mapster_wordpress_maps_maplibre", plugin_dir_url( __FILE__ ) . 'css/maplibre-1.15.2.css', array(), $this->version, 'all' );
		wp_register_style( "mapster_wordpress_maps_mapbox", plugin_dir_url( __FILE__ ) . 'css/mapbox-gl-2.4.1.css', array(), $this->version, 'all' );
		wp_register_style( "mapster_wordpress_maps_mapbox_geocoder", plugin_dir_url( __FILE__ ) . 'css/mapbox-gl-geocoder-4.7.2.css', array(), $this->version, 'all' );
		wp_register_style( "mapster_wordpress_maps_leaflet_geosearch", plugin_dir_url( __FILE__ ) . 'css/leaflet-geosearch-3.0.5.css', array(), $this->version, 'all' );
		wp_register_style( "mapster_wordpress_maps_leaflet_locatecontrol", plugin_dir_url( __FILE__ ) . 'css/leaflet-locatecontrol-0.74.0.css', array(), $this->version, 'all' );
		wp_register_style( "mapster_wordpress_maps_leaflet_fullscreen", plugin_dir_url( __FILE__ ) . 'css/leaflet-fullscreen-1.0.1.css', array(), $this->version, 'all' );

		wp_register_style( "mapster_wordpress_maps_leaflet", plugin_dir_url( __FILE__ ) . 'css/leaflet-1.7.1.css', array(), $this->version, 'all' );
	}

	/**
	 * Register the JavaScript for the public-facing side of the site.
	 *
	 * @since    1.0.0
	 */
	public function enqueue_scripts() {

		wp_register_script( "mapster_wordpress_maps_maplibre", plugin_dir_url( __FILE__ ) . 'js/maplibre-1.15.2.js', array( 'jquery' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_maplibre_geocoder", plugin_dir_url( __FILE__ ) . 'js/mapbox-gl-geocoder-4.7.2.js', array( 'mapster_wordpress_maps_maplibre' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_maplibre_directions", plugin_dir_url( __FILE__ ) . 'js/mapbox-gl-directions-4.1.0.js', array( 'mapster_wordpress_maps_maplibre_geocoder' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_maplibre_turf", plugin_dir_url( __FILE__ ) . 'js/turf-6.5.0.js', array( 'mapster_wordpress_maps_maplibre_directions' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_maplibre_geosearch", plugin_dir_url( __FILE__ ) . 'js/leaflet-geosearch-3.0.5.js', array( 'mapster_wordpress_maps_maplibre_turf' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_maplibre_js", plugin_dir_url( __FILE__ ) . 'js/mapster-wordpress-maps-maplibre.js', array( 'mapster_wordpress_maps_maplibre_geosearch' ), $this->version, false );
		wp_localize_script( "mapster_wordpress_maps_maplibre_js", 'params', array(
				'rest_url' => get_rest_url(),
				'mapbox_access_token' => get_option( 'mapbox_access_token' )
		));

		wp_register_script( "mapster_wordpress_maps_mapbox", plugin_dir_url( __FILE__ ) . 'js/mapbox-gl-2.4.1.js', array( 'jquery' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_mapbox_geocoder", plugin_dir_url( __FILE__ ) . 'js/mapbox-gl-geocoder-4.7.2.js', array( 'mapster_wordpress_maps_mapbox' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_mapbox_directions", plugin_dir_url( __FILE__ ) . 'js/mapbox-gl-directions-4.1.0.js', array( 'mapster_wordpress_maps_mapbox_geocoder' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_mapbox_turf", plugin_dir_url( __FILE__ ) . 'js/turf-6.5.0.js', array( 'mapster_wordpress_maps_mapbox_directions' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_mapbox_js", plugin_dir_url( __FILE__ ) . 'js/mapster-wordpress-maps-mapbox.js', array( 'mapster_wordpress_maps_mapbox_turf' ), $this->version, false );
		wp_localize_script( "mapster_wordpress_maps_mapbox_js", 'params', array(
				'rest_url' => get_rest_url(),
				'mapbox_access_token' => get_option( 'mapbox_access_token' )
		));


		wp_register_script( "mapster_wordpress_maps_leaflet", plugin_dir_url( __FILE__ ) . 'js/leaflet-1.7.1.js', array( 'jquery' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_leaflet_turf", plugin_dir_url( __FILE__ ) . 'js/turf-6.5.0.js', array( 'mapster_wordpress_maps_leaflet' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_leaflet_geosearch", plugin_dir_url( __FILE__ ) . 'js/leaflet-geosearch-3.0.5.js', array( 'mapster_wordpress_maps_leaflet_turf' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_leaflet_locatecontrol", plugin_dir_url( __FILE__ ) . 'js/leaflet-locatecontrol-0.74.0.js', array( 'mapster_wordpress_maps_leaflet_geosearch' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_leaflet_fullscreen", plugin_dir_url( __FILE__ ) . 'js/leaflet-fullscreen-1.0.1.js', array( 'mapster_wordpress_maps_leaflet_locatecontrol' ), $this->version, false );
		wp_register_script( "mapster_wordpress_maps_leaflet_js", plugin_dir_url( __FILE__ ) . 'js/mapster-wordpress-maps-leaflet.js', array( 'mapster_wordpress_maps_leaflet_fullscreen' ), $this->version, false );
		wp_localize_script( "mapster_wordpress_maps_leaflet_js", 'params', array(
				'rest_url' => get_rest_url()
		));

	}

	/**
	 * Register shortcode
	 *
	 * @since    1.0.0
	 */
	public function mapster_wordpress_maps_register_shortcodes() {
		add_shortcode( 'wordpress_maps', array( $this, 'mapster_wordpress_maps_shortcode_display') );
	}

	/**
	 * Map shortcode logic
	 *
	 * @since    1.0.0
	 */
	public function mapster_wordpress_maps_shortcode_display( $atts ){

		if($atts['type'] === 'maplibre') {
			wp_enqueue_style( "mapster_wordpress_maps_maplibre" );
			wp_enqueue_style( "mapster_wordpress_maps_mapbox_geocoder" );
			wp_enqueue_style( "mapster_wordpress_maps_mapbox_directions" );

			wp_enqueue_script( "mapster_wordpress_maps_maplibre" );
			wp_enqueue_script( "mapster_wordpress_maps_maplibre_geocoder" );
			wp_enqueue_script( "mapster_wordpress_maps_maplibre_directions" );
			wp_enqueue_script( "mapster_wordpress_maps_maplibre_turf" );
			wp_enqueue_script( "mapster_wordpress_maps_maplibre_geosearch" );
			wp_enqueue_script( "mapster_wordpress_maps_maplibre_js" );
		}

		if($atts['type'] === 'mapbox') {
			wp_enqueue_style( "mapster_wordpress_maps_mapbox" );
			wp_enqueue_style( "mapster_wordpress_maps_mapbox_geocoder" );
			wp_enqueue_style( "mapster_wordpress_maps_mapbox_directions" );

			wp_enqueue_script( "mapster_wordpress_maps_mapbox" );
			wp_enqueue_script( "mapster_wordpress_maps_mapbox_geocoder" );
			wp_enqueue_script( "mapster_wordpress_maps_mapbox_directions" );
			wp_enqueue_script( "mapster_wordpress_maps_mapbox_turf" );
			wp_enqueue_script( "mapster_wordpress_maps_mapbox_js" );
		}

		if($atts['type'] === 'leaflet') {
			wp_enqueue_style( 'dashicons' );
			wp_enqueue_style( "mapster_wordpress_maps_leaflet" );
			wp_enqueue_style( "mapster_wordpress_maps_leaflet_geosearch" );
			wp_enqueue_style( "mapster_wordpress_maps_leaflet_locatecontrol" );
			wp_enqueue_style( "mapster_wordpress_maps_leaflet_fullscreen" );

			wp_enqueue_script( "mapster_wordpress_maps_leaflet" );
			wp_enqueue_script( "mapster_wordpress_maps_leaflet_turf" );
			wp_enqueue_script( "mapster_wordpress_maps_leaflet_geosearch" );
			wp_enqueue_script( "mapster_wordpress_maps_leaflet_locatecontrol" );
			wp_enqueue_script( "mapster_wordpress_maps_leaflet_fullscreen" );
			wp_enqueue_script( "mapster_wordpress_maps_leaflet_js" );
		}

		wp_enqueue_style( "mapster_wordpress_maps" );

		return "<div><div class='mapster-wordpress-maps' id='mapster-wordpress-maps-" . $atts['id'] . "' data-type='" . $atts['type'] . "'></div></div>";
	}

}
