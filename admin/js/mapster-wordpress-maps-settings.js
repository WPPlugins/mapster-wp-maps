(function( $ ) {

  var documentToImport = false;

  $(document).on('change', '#gl-js-import-file', function(e) {
    GLJSgeoJSONUploaded(e);
  })
  const GLJSgeoJSONUploaded = async (e) => {
    const fileContents = await new Response(e.target.files[0]).json()
    importGLJSGeoJSON(fileContents)
  }
  const importGLJSGeoJSON = (file) => {
    if(!file) {
      window.alert("Please upload a file.");
    } else {
      const errors = geojsonhint.hint(file)
      if(errors.length === 0) {
        documentToImport = file;
      } else {
        window.alert('GeoJSON error: ' + JSON.stringify(errors));
      }
    }
  }

  $(document).on('click', '#gl-js-import-button', function() {
    if(documentToImport) {
      fetch(window.params.rest_url + 'mapster-wp-maps/import', {
        headers : {
          'X-WP-Nonce' : window.params.nonce,
          'Content-Type' : 'application/json'
        },
        method : "POST",
        body : JSON.stringify({
          file : documentToImport,
          category : $('#import-category').val()
        })
      }).then(resp => resp.json()).then(response => {
        console.log(response);
        $('#import-result span').html(response.count);
        $('#import-result').fadeIn();
      })
    } else {
      window.alert("Please upload a file.");
    }
  })

})(jQuery)
