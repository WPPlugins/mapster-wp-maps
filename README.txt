=== Mapster WP Maps ===
Contributors: tempranova, mapster
Donate link: https://wpmaps.mapster.me/
Tags:  mapbox gl js, maplibre, mapbox, maps, interactive map, real estate, map shortcode, gl js
Requires at least: 5.0.0
Tested up to: 6.0
Stable tag: 1.2.25
License: GPLv2 or later
License URI: http://www.gnu.org/licenses/gpl-2.0.html

Mapster WP Maps is the smoothest, easiest way to make maps for your site. No API keys required.

== Description ==

Mapster's on a mission! With Mapster WP Maps, we're trying to make the best map editor and creator available for Wordpress. So many of the existing plugins out there are outdated, difficult to use, and, worst of all, hide really basic features behind a paywall.

Check out [Mapster WP Maps Pro](https://wpmaps.mapster.me/pro) for much more advanced features such as mass editing, huge imports, store locators, hover styling, and more.

With Wordpress Maps, we currently integrate MapLibre (the open source Mapbox), Mapbox, and Google Maps.

Learn more about the plugin, get started, and check out the documentation at [https://wpmaps.mapster.me/](https://wpmaps.mapster.me/).

You can use this plugin with or without access tokens and API keys, however you need.

A few features across different map types include:

*   Live map editor as you change and edit your map
*   Ability to add circles, markers, text, lines, polygons, and popups to your maps, and style them in many ways
*   Unlimited number of maps, unlimited features and markers
*   Control over map size, display, controls on the map, interactivity, and more
*   Integration of location searches, directions plugins, and more to come

We have a [feature request forum open](https://mapster.frill.co/b/kvj7njve/feature-ideas) where you can feel free to submit feature requests and we will prioritize and respond to these.

This plugin effectively replaces our previous WP Mapbox GL JS plugin, which was a bit old and difficult to develop. This new plugin is much simpler to use and allows much more efficient development and bug fixing.

We have some FAQs and instructions up at [https://wpmaps.mapster.me/](https://wpmaps.mapster.me/), with more coming in the coming months! Please hit us up with any feature requests or bugs that you run into.

Love,

Your Friends at [Mapster](https://mapster.me)

== Installation ==

1. Upload `mapster-wp-maps.php` to the `/wp-content/plugins/` directory
2. Activate the plugin through the 'Plugins' menu in WordPress
3. Add an Access Token if you would like to use custom Mapbox styles or geocoders
4. Click on "Maps" to start building your maps.
5. Use the provided shortcodes to output these maps in your posts or widgets.

== Frequently Asked Questions ==

= Something seems broken! =

Get in touch with us at https://wpmaps.mapster.me/ and we'll message you back right away.

= I'm not sure which type of map I should make! =

No worries, we have posts to help you understand at https://wpmaps.mapster.me/.

= Do you have X feature? =

Email us at https://mapster.me, write a [feature request](https://mapster.frill.co/b/kvj7njve/feature-ideas), or leave a comment in the Wordpress Support Forum.

== Screenshots ==

1. Map editing interface.
2. Filter by distance with geocoding.
3. More editing.

== Changelog ==

= 1.2.25 =
* Fix to embed code
* Allowing uploading errored geojsons
* Ability to change editing map style
= 1.2.24 =
* Fixing encoding in Dropdown List
* Mobile breakpoints
* Update to latest ACF version, extracting styles
= 1.2.21 =
* Improvements to User Submission
* Expandable map edit screen
* Download geoJSON edit screen
* Showing proper labels for complex ACF fields
* Adding Gutenberg selection block for map
* Custom Images as base maps
* Fix to map rotation (bearing)
= 1.2.20 =
* Labels on checkboxes for filter
* Strings for User Submission
* WPML integration User Submission
* Editing permissions User Submission
= 1.2.19 =
* User Submission popups
* Adding link to store locator fields
* Category filter interact with Store Locator
* Multi features initial shape
= 1.2.18 =
* Restriction of user movement on map
* Allowed area during user submission
* Adding custom HTML control
* Adding CSV export user submissions
* Adding clustering by category
* Translation strings for submission process
= 1.2.17 =
* Bug fix layer trigger popup on load
= 1.2.16 =
* Revision of user submission
= 1.2.15 =
* Geocoder control fix
= 1.2.14 =
* Ensure code fields show up in Free version
* Adding globe view
* Add geolocation on by default to control
* Properly render HTML entities in Custom Search Filter
* Remove marker from Custom Search Filter, add automatic popup open on markers
= 1.2.13 =
* Open popup on feature layer on map load
* Bug related to lines automatically showing dashes
* Bug with X/Y positioning on labels and icons in production
* Adding function to add category to a div
* Making sure properties formatted properly when objects
* Bug editing features in user submission with template overwrite
* Loading support for Elementor elements
* Unhiding height fields
* Adding custom lat/long and zoom options to shortcode
= 1.2.12 =
* Layout user submission
* Adding wrapper, CSS, JS to user submission
= 1.2.11 =
* Bug with duplication importing
* Migration tool and documentation
* Category fix
* Semantic change user submission
= 1.2.10 =
* First implementation 3D models
* Adding starter tutorial
* ListControl fix
= 1.2.9 =
* Adding custom spatial database
* Adding MultiPolygon, MultiLineString editing
* Spatial API 1.0
* Fix for local ACF and ACF Pro
= 1.2.8 =
* Minor Mass Edit js bug
= 1.2.7 =
* Full width fix for all containers
* Optional widths for sidebar
* Secondary categories in advanced importer
* Adding dynamic features to custom HTML popup templates
* Gallery margin-left fix
= 1.2.6 =
* Adding custom style JSON
* Google Maps first integration
* Hiding Mapster WP Maps ACF field
= 1.2.5 =
* Import bug with many properties
* Mass edit small bug
= 1.2.4 =
* Map projections
* Update Mapbox 2.8.2
* Adding 3D models first pass
= 1.2.3 =
* Clustering for markers
* 3D extrusions
* Pitch and rotate enabled
= 1.2.2 =
* Hover effects for popups
= 1.2.1 =
* Custom HTML for popups
= 1.2.0 =
* Integrating Freemius
= 1.1.5 =
* Updates for WPML fetch all language posts
* Fixing front end geocoder
= 1.1.4 =
* Adding map display to location, line, and polygon post types
* Fatal error
* Image issue fixed
= 1.1.3 =
* Major PHP bug fixed
= 1.1.2 =
* CSS Admin menu
* Domain fix
= 1.1.1 =
* Popups stay open on mouse hover option
* Customizable permalinks
* Breaking errors
= 1.1.0 =
* Numerous bug fixes
* Splitting plugin into Basic and Pro
* Quality of life fixes
= 1.0.3 =
* Editor bug fixes
* Marker overlapping bug fix
= 1.0.2 =
* Bug fixes custom scripts
* Allowing large file uploads
= 1.0.1 =
* Bug fixes marker popups and dropdown list
= 1.0.0 =
* Rewrite to make plugin more extendable and developer-friendly
* Store locator functionality and addon
* Numerous smaller bug fixes
= 0.5.16 =
* Allow MultiLineString and MultiPolygon uploads into features
* Significantly expanded Store Locator functionality
* Prepping for addon plugins
= 0.5.15 =
* Adding user submission of features
* Bug with search filter not loading geocoder
= 0.5.14 =
* Allowing category filter to be initialized "off"
= 0.5.13 =
* Updating initial bounds zoom
* Some issues with the last update, missing scripts
= 0.5.12 =
* Improvement to script loading
* Placeholder option for list control
* Ability to turn off map horizontal duplication
= 0.5.11 =
* Conditional script loading
* Editor improvements adding/deleting
* Editor improvements clustering icons
* Addition of gallery slideshow to popups
* Ability to open popups in a sidebar instead
* Ability to enter in location coordinates directly
= 0.5.10 =
* More API bug fixes
= 0.5.9 =
* Bug fixes editor
* Bug fixes API
* Marker fix for category filter
= 0.5.8 =
* Marking some features as in development
* Improving marker image sizes
= 0.5.7 =
* Improving marker clicks during mobile
* Major loading improvements for larger maps
= 0.5.6 =
* Fixing multiple maps on one page
* Cross-origin image fix
* Properly calling titles for filters
* Click hover popups in mobile
= 0.5.5 =
* Increasing specificity of button styles
* Adding geosearch to Lines and Polygons
= 0.5.4 =
* Fix pointer background bug
* Easy duplication of posts
* Improved bounds loading
* Marker click to URL
= 0.5.3 =
* Import geoJSON
* Ability to interact via custom scripts
* Full width maps
* Fixed Safari/Firefox icon bug
= 0.5.1 =
* Import from Mapbox WP GL JS
* Add/remove features by category
= 0.5.0 =
* Complete rewrite with ACF and jQuery
= 0.4.3 =
* Adding Mapbox Terrain
* Adding custom tilesets
* Set view with a button
* Tutorial links
= 0.4 =
* Switching Mapbox 1.13 to MapLibre
= 0.3 =
* Adding delete functionality
* Improving geocoding
* Improving view control
= 0.2 =
* Adding location geocoding
= 0.1 =
* Push to do beta testing.
