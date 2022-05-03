(function( $ ) {

  let pageToLoad = 1;
  let feature_types = $('#mapster-search-button').data('feature_types');

  function doSearch() {
    const val = $('#mapster-search-input').val();
    if(val.length > 2) {
      $('#mapster-search-loader').show();
      fetch(`${window.params.rest_url}mapster-wp-maps/search-features?query=${val}&feature_types=${feature_types}&page=${pageToLoad}`).then(resp => resp.json()).then(response => {

        $('#mapster-search-loader').hide();

        let newHTML = '';
        if(response.results.length > 0) {
          response.results.forEach(result => {
            newHTML += `
              <li>
                <h3>${result.title}</h3>
                <div class="mapster-search-link"><a href="${result.link}">See More</a></div>
              </li>
            `
          })
          $('.mapster-search-results ul').html(newHTML);

          if((pageToLoad * 10) < response.total) {
            $('.mapster-search-page-next').fadeIn();
          } else {
            $('.mapster-search-page-next').fadeOut();
          }
          if(pageToLoad > 1) {
            $('.mapster-search-page-prev').fadeIn();
          } else {
            $('.mapster-search-page-prev').fadeOut();
          }
        } else {
          $('.mapster-search-results ul').html('No results found for "'+val+'".');
        }
      })
    } else {
      $('.mapster-search-results ul').html('Please enter at least 3 letters for your search.');
    }
  }

  $(document).on('keypress', '#mapster-search-input', function(e) {
      if (e.which == 13) {
        doSearch();
      }
  });

  $(document).on('click', '#mapster-search-button', function() {
    pageToLoad = 1;
    doSearch();
  })

  $(document).on('click', '.mapster-search-page-next', () => {
    pageToLoad = pageToLoad + 1;
    doSearch();
  })

  $(document).on('click', '.mapster-search-page-prev', () => {
    pageToLoad = pageToLoad - 1;
    doSearch();
  })

})(jQuery)
