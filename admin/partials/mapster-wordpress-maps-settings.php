<?php

	$settings_page_id = get_option('mapster_settings_page');

?>
	<style>
	.acf-form-submit {
		margin: 10px;
	}
	</style>
	<div class="wrap">

		<h1>Mapster Maps Settings</h1>
		<?php
			acf_form(array(
				"post_id" => $settings_page_id,
				'submit_value' => __("Save Settings", 'acf'),
				'updated_message' => __("Settings saved!", 'acf'),
			));
		?>

	</div>
