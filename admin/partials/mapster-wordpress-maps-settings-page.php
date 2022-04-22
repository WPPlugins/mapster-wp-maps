<?php

	include dirname(__DIR__) . '/includes/mapster-wordpress-maps-settings.php';

	if(class_exists('Mapster_Wordpress_Maps_Pro')) {
		include dirname(__DIR__) . '/../../mapster-wordpress-maps-pro/admin/includes/mapster-wordpress-maps-pro-settings.php';
	} else {
		class Mapster_Wordpress_Maps_Admin_Settings_Pro extends Mapster_Wordpress_Maps_Admin_Settings {}
	}

	$MWM_Admin_Settings = new Mapster_Wordpress_Maps_Admin_Settings_Pro;

	$settings_page_id = get_option('mapster_settings_page');
	add_thickbox();

	$i8ln = new Mapster_Wordpress_Maps_i18n();
	$translation_strings = $i8ln->get_mapster_strings()['settings'];

?>
	<div class="wrap">
		<h1><?php echo $translation_strings['Settings Header']; ?></h1>
		<p><?php echo $translation_strings['Settings Description']; ?></p>
		<div style="display: flex;">
			<div style="width: 50%;">
				<?php
					acf_form(array(
						"post_id" => $settings_page_id,
						'submit_value' => $translation_strings['Settings Save Button'],
						'updated_message' => $translation_strings['Settings Save Message'],
					));
				?>
			</div>
			<div style="width: 50%; padding-left: 20px;">
				<?php $MWM_Admin_Settings->mapster_output_importer_button(); ?>
				<div id="mapster-importer-modal" style="display: none;">
					<?php $MWM_Admin_Settings->mapster_output_importer_info(); ?>
					<?php $MWM_Admin_Settings->mapster_output_importer_tabs(); ?>
					<?php $MWM_Admin_Settings->mapster_output_geo_file_importer_parent(); ?>
					<?php $MWM_Admin_Settings->mapster_output_gl_js_importer_parent(); ?>
				</div>
			</div>
		</div>

	</div>

	<script>
		(function( $ ) {

			const Importer = new MWM_Settings_Importer();
			Importer.init();

		})(jQuery)
	</script>
