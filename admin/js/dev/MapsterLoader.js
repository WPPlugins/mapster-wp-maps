(function( $ ) {
  if(window.params.public) {
    // Public
    $('.mapster-wp-maps').each(function() {
        const post_id = $(this).attr('id').replace('mapster-wp-maps-', '');
        const single_feature_id = $(this).data('single_feature_id') !== "" ? $(this).data('single_feature_id') : false;

        const newMap = new MapsterMap(post_id, window.params.public, single_feature_id);
        newMap.init();
    });
  } else {
    // Editor
    let embedMessage = 'Publish this post to generate an embed code.';
    const params = new URLSearchParams(window.location.search)
    if(params.has('post')) {
      let embedURL = window.params.directory.replace('mapster-wp-maps/admin/', 'mapster-wp-maps-pro/admin/includes/mapster-embed-map.php');
      embedURL = embedURL + '?map_id=' + params.get('post');
      embedMessage = `<embed src="${embedURL}" />`
    }
  	if(document.body.classList.contains( 'block-editor-page' )) {
  		$('#mapster-wp-maps-preview').prependTo('#normal-sortables');
      $('.acf-field-625df5ebf4ecc .acf-input').text(embedMessage);
  	} else {
  		$('#mapster-wp-maps-preview').prependTo('#acf_after_title-sortables');
      $('.acf-field-625df5ebf4ecc .acf-input').text(embedMessage);
  	}

  	var totalFields = acf.getFields().length;
  	var totalSelect2Fields = 4; // locations, lines, polygons, categories. This is iffy. Add custom class maybe?
  	var fieldsReady = 0;
  	var select2Ready = 0;

  	function checkToLoad(selectOrNot) {
  		if(selectOrNot !== 'select') {
  			fieldsReady += 1;
  		}
  		if(fieldsReady === totalFields && totalSelect2Fields === select2Ready) {
        const newMap = new MapsterMap('map', window.params.public, false);
        newMap.init();
  		}
  	}

  	acf.add_action('ready_field', checkToLoad);
  	acf.addAction('select2_init', function( $select, args, settings, field ) {
  	   select2Ready += 1;
  		 checkToLoad('select');
  	});
  }

})( jQuery );
