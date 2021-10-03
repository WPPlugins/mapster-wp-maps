<?php
function save_mapbox_gl_js_settings() {
	if( isset($_POST['mapster-wordpress-maps-settings-nonce']) && wp_verify_nonce( $_POST['mapster-wordpress-maps-settings-nonce'], 'mapster-wordpress-maps-settings-nonce' ) ) {
		if(current_user_can( 'manage_options' ) ) {

			// Save access token
			if ( $_POST['mapbox_access_token'] && is_string($_POST['mapbox_access_token'])) {
				$sanitized_access_token = sanitize_text_field($_POST['mapbox_access_token']);
	      update_option( 'mapbox_access_token', $sanitized_access_token, true );
			}

		}
	}
}
save_mapbox_gl_js_settings();

?>

<div class="wrap">

	<h1>WP Mapbox GL JS Settings</h1>

	<p>Enter your <a href="https://www.mapbox.com/account/access-tokens" target="_blank">access token</a> here.
	<p><a href="https://www.mapster.me/wp-mapbox-gl-js/wp-mapbox-gl-js-shortcode-documentation/" target="_blank">Visit the documentation</a> to learn more about using the WP Mapbox GL JS shortcode. More features coming soon!</p>

  <form action="" method="POST">
		<?php wp_nonce_field( 'mapster-wordpress-maps-settings-nonce','mapster-wordpress-maps-settings-nonce' ); ?>
  	<div id="poststuff">
  		<div id="post-body" class="metabox-holder columns-2">

  			<div id="postbox-container-2" class="postbox-container">
  				<div id="custom_maps_categorydiv" class="postbox" style="display: block;">
  					<h2 style="margin:10px;" class="hndle ui-sortable-handle"><span>Mapbox Credentials</span></h2>
  					<div class="inside">
  						<p><strong><label for="custom_maps_category">Enter Mapbox Access Token</label></strong></p>
							<p>This is required in order to use any map services with mapbox (creating and editing maps).</p>
  				    <input style="width: 100%;" id="mapbox_access_token" type="text" name="mapbox_access_token" value="<?php echo esc_html(get_option( 'mapbox_access_token' )); ?>">
							<br />
							<br />
							<input type="submit" name="saveCredentials" class="button button-primary button-large" value="Save Credentials" />
  					</div>
					</div>
  			</div>

  		</div>
  	</div>
  </form>


</div>
