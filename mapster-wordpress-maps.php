<?php

/**
 * The plugin bootstrap file
 *
 * This file is read by WordPress to generate the plugin information in the plugin
 * admin area. This file also includes all of the dependencies used by the plugin,
 * registers the activation and deactivation functions, and defines a function
 * that starts the plugin.
 *
 * @link              https://mapster.me
 * @since             1.2.4
 * @package           Mapster_Wordpress_Maps
 *
 * @wordpress-plugin
 * Plugin Name:       Mapster WP Maps
 * Plugin URI:        https://wpmaps.mapster.me/
 * Description:       Mapster WP Maps is the smoothest, easiest way to make maps for your site. No API keys required.
 * Version:           1.2.4
 * Author:            Mapster Technology Inc
 * Author URI:        https://mapster.me
 * License:           GPL-2.0+
 * License URI:       http://www.gnu.org/licenses/gpl-2.0.txt
 * Text Domain:       mapster-wp-maps
 * Domain Path:       /languages
 *
 * @fs_premium_only /includes/acf-code-field/, /includes/carbon-fields/, /public/js/pro/, /admin/js/dev/, /admin/js/pro/, /admin/css/pro/, /admin/api/class-mapster-wordpress-maps-pro-api.php, /admin/includes/mapster-embed-map.php, /admin/includes/mapster-submission-template.php, /admin/partials/class-mapster-wordpress-maps-mass-edit.php
 */

// If this file is called directly, abort.
if ( ! defined( 'WPINC' ) ) {
	die;
}

/*
JS BUILD COMMANDS
terser .\admin\js\dev\controls\DownloadControl.js .\admin\js\dev\controls\ListControl.js .\admin\js\dev\controls\PitchToggle.js .\admin\js\dev\controls\CategoryControl.js .\admin\js\dev\MapsterConstants.js .\admin\js\dev\MapsterHelpers.js .\admin\js\dev\MapsterCore.js .\admin\js\dev\MapsterContainer.js .\admin\js\dev\MapsterMap.js .\admin\js\dev\MapsterLoader.js --compress --mangle --comments /\<\/?fs_premium_only\>/i --output admin\js\dist\mwp.js
terser .\admin\js\mapster-wordpress-maps-popup.js --compress --mangle --output .\admin\js\dist\mwp-popup.js
*/

/**
 * Currently plugin version.
 * Start at version 1.0.0 and use SemVer - https://semver.org
 * Rename this for your plugin and update it as you release new versions.
 */
define( 'MAPSTER_WORDPRESS_MAPS_VERSION', '1.2.4' );
define( 'MAPSTER_LOCAL_TESTING', get_bloginfo('name') == "Mapster Wordpress Maps Development" ? true : false);

/**
 * Freemius loading and integration
 */
if ( function_exists( 'mwm_fs' ) ) {
  mwm_fs()->set_basename( true, __FILE__ );
} else {
	if ( ! function_exists( 'mwm_fs' ) ) {
	   // Create a helper function for easy SDK access.
	   function mwm_fs() {
	       global $mwm_fs;

	       if ( ! isset( $mwm_fs ) ) {
	           // Include Freemius SDK.
	           require_once dirname(__FILE__) . '/freemius/start.php';

	           $mwm_fs = fs_dynamic_init( array(
	               'id'                  => '10260',
	               'slug'                => 'mapster-wp-maps',
	               'type'                => 'plugin',
	               'public_key'          => 'pk_91077b881f40e3e18dd3c28db6e1d',
	               'is_premium'          => true,
	               'premium_suffix'      => 'Pro',
	               // If your plugin is a serviceware, set this option to false.
	               'has_premium_version' => true,
	               'has_addons'          => false,
	               'has_paid_plans'      => true,
	               'menu'                => array(
	                   'slug'           => 'wordpress-maps-settings',
	                   'contact'        => false,
	                   'support'        => false,
	                   'parent'         => array(
	                       'slug' => 'edit.php?post_type=mapster-wp-map',
	                   ),
	               ),
	               // Set the SDK to work in a sandbox mode (for development & testing).
	               // IMPORTANT: MAKE SURE TO REMOVE SECRET KEY BEFORE DEPLOYMENT.
	               'secret_key'          => 'sk_tED25<?[UI#A#zI1h~-kK2WMED8@C',
	           ) );
	       }

	       return $mwm_fs;
	   }

	   // Init Freemius.
	   mwm_fs();
	   // Signal that SDK was initiated.
	   do_action( 'mwm_fs_loaded' );
		 function mapster_custom_is_submenu_visible( $is_visible, $menu_id ) {
		    return false;
		 }
		 mwm_fs()->add_filter( 'is_submenu_visible', 'mapster_custom_is_submenu_visible', 10, 2 );
	}
}

/**
 * ACF loading and integration
 */
if ( ! class_exists( 'ACF' ) ) {
	include_once( plugin_dir_path( __FILE__ ) . 'includes/acf/acf.php' );
	add_filter('acf/settings/url', 'my_acf_settings_url');
	function my_acf_settings_url( $url ) {
	    return plugin_dir_url( __FILE__ ) . 'includes/acf/';
	}
	if(!MAPSTER_LOCAL_TESTING) {
		add_filter('acf/settings/show_admin', 'my_acf_settings_show_admin');
		function my_acf_settings_show_admin( $show_admin ) {
			if(is_plugin_active('advanced-custom-fields/acf.php')) {
				return true;
			} else {
		    return false;
			}
		}
	}
}
include_once( plugin_dir_path( __FILE__ ) . 'includes/acf-mapster-map/acf-mapster-map.php' );
include_once( plugin_dir_path( __FILE__ ) . 'includes/acf-photo-gallery-field/navz-photo-gallery.php' );
if(!MAPSTER_LOCAL_TESTING) {
	include_once( plugin_dir_path( __FILE__ ) . 'admin/includes/acf-map-fields.php' );
}

if ( mwm_fs()->is__premium_only() ) {
	if ( ! class_exists( 'Carbon_Fields' ) ) {
		include_once( plugin_dir_path( __FILE__ ) . 'includes/carbon-fields/carbon-fields-plugin.php' );
	}
	if ( ! class_exists( 'acf_code_field' ) ) {
		include_once( plugin_dir_path( __FILE__ ) . 'includes/acf-code-field/acf-code-field.php' );
	}
}

/**
 * The code that runs during plugin activation.
 * This action is documented in includes/class-mapster-wordpress-maps-activator.php
 */
function activate_mapster_wordpress_maps() {
	require_once plugin_dir_path( __FILE__ ) . 'includes/class-mapster-wordpress-maps-activator.php';
	Mapster_Wordpress_Maps_Activator::activate();
}

/**
 * The code that runs during plugin deactivation.
 * This action is documented in includes/class-mapster-wordpress-maps-deactivator.php
 */
function deactivate_mapster_wordpress_maps() {
	require_once plugin_dir_path( __FILE__ ) . 'includes/class-mapster-wordpress-maps-deactivator.php';
	Mapster_Wordpress_Maps_Deactivator::deactivate();
}

register_activation_hook( __FILE__, 'activate_mapster_wordpress_maps' );
register_deactivation_hook( __FILE__, 'deactivate_mapster_wordpress_maps' );

/**
 * The core plugin class that is used to define internationalization,
 * admin-specific hooks, and public-facing site hooks.
 */
require plugin_dir_path( __FILE__ ) . 'includes/class-mapster-wordpress-maps.php';

/**
 * Begins execution of the plugin.
 *
 * Since everything within the plugin is registered via hooks,
 * then kicking off the plugin from this point in the file does
 * not affect the page life cycle.
 *
 * @since    1.0.0
 */
function run_mapster_wordpress_maps() {

	$plugin = new Mapster_Wordpress_Maps();
	$plugin->run();

}
run_mapster_wordpress_maps();
