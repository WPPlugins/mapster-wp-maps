
class ListControl {

  constructor(options, locations, lines, polygons, markers, mapLibrary) {
    this.sort_by_distance = options.sort_by_distance;
    this.show_distance = options.show_distance;
    this.units = options.units;
    this.markers = markers;
    this.mapLibrary = mapLibrary;
    this.listing_type = options.listing_type;
    this.number_of_locations = options.number_of_locations;
    this.store_locator = options.store_locator_options.enable;
    this.sort_hours_by_day = options.store_locator_options.sort_hours_by_day;
    this.features = locations.concat(lines.concat(polygons));
    this.currentPage = 1;
    this.storedBounds = null;
  }

  storeLocatorHTML(featuresToShow) {
    return `<div>Download the store locator addon to enable this functionality.</div>`
  }

  setHTML(returnHTML) {
    const helpers = new MapsterHelpers();
    var html = '<ul>';
    var featuresToPage = [];
    this.features.forEach((feature, i) => {
      var currentFeature = helpers.makeFeatureJSON(feature.data);
      if(this.show_distance || this.sort_by_distance) {
        var distance = turf.distance(
          turf.center(currentFeature).geometry.coordinates,
          [this.map.getCenter().lng, this.map.getCenter().lat]
        );
        feature.distance = distance * (this.units === 'imperial' ? 0.621371 : 1);
      }
      featuresToPage.push(feature)
    });
    if(this.sort_by_distance) {
      featuresToPage = featuresToPage.sort((a, b) => a.distance > b.distance ? 1 : -1);
    }
    var featuresToShow = [];
    featuresToPage.forEach((feature, i) => {
      if(this.listing_type === 'paginate') {
        if(this.number_of_locations * (this.currentPage - 1) <= i && this.number_of_locations * this.currentPage > i ) {
          featuresToShow.push(feature);
        }
      } else {
        featuresToShow = featuresToPage;
      }
    })
    if(this.store_locator) {
      html = this.storeLocatorHTML(html, featuresToShow);
    } else {
      featuresToShow.forEach(feature => {
        html += `
          <li data-id="${feature.id}">
            ${feature.title}
            <em>${feature.distance ? feature.distance.toFixed(2) + (this.units === 'imperial' ? 'miles' : 'km') : ''}</em>
          </li>
        `
      })
    }
    html += '</ul>'
    if(this.listing_type === 'paginate') {
      html += '<div class="mapster-paging">'
      if(this.currentPage > 1) {
        html += '<span class="mapster-back dashicons dashicons-arrow-left"></span>'
      }
      if(this.number_of_locations * this.currentPage < this.constants.returnMapFeatures().length) {
        html += '<span class="mapster-next dashicons dashicons-arrow-right"></span>'
      }
      html += '</div>';
    }
    if(!returnHTML) {
      jQuery('.mapster-list-control-content').html(html);
    } else {
      return html;
    }
  }

  getStoreHTML(feature) {
    return '';
  }

  addListeners() {
    var that = this;
    const helpers = new MapsterHelpers();
    jQuery(document).on('click', '.mapster-list-control li', function() {
      var feature = that.features.find(feature => parseInt(feature.id) == jQuery(this).data('id'))
      var currentFeature = helpers.makeFeatureJSON(feature.data);
      var featureGeometry = currentFeature.features[0];
      if(featureGeometry.geometry.type === "Point") {
        const thisMarker = that.markers.find(marker => marker.mapsterProperties.id === feature.id);
        if(thisMarker && feature.data.enable_popup) {
          thisMarker.setPopup(new that.mapLibrary.Popup(helpers.returnPopupOptions(feature.data)).setHTML(helpers.getPopupHTML(feature.id, feature.data))).togglePopup();
        }
        that.map.flyTo({ center : featureGeometry.geometry.coordinates, zoom : 15 })
      } else {
        var bbox = turf.bbox(featureGeometry);
        that.map.fitBounds(bbox, { padding : 20 });
      }
      if(that.store_locator) {
        jQuery('.mapster-list-control-content').hide();
        jQuery('.mapster-list-control-single-content').show();
        jQuery('.mapster-list-control-single-content').html(that.getStoreHTML(feature));
      }
    })
    jQuery(document).on('click', '.mapster-next', () => {
      this.currentPage = this.currentPage + 1;
      this.setHTML();
    })
    jQuery(document).on('click', '.mapster-back', () => {
      this.currentPage = this.currentPage - 1;
      this.setHTML();
    })
    jQuery(document).on('click', '.mapster-store-locator-results', () => {
      jQuery('.mapster-list-control-content').show();
      jQuery('.mapster-list-control-single-content').hide();
      jQuery('.mapster-list-control-single-content').empty();
      that.map.fitBounds(that.storedBounds);
    })
  }

  onAdd(map) {
    this.map = map;
    var classToAdd = '';
    this.storedBounds = this.map.getBounds();
    this._container = document.createElement('div');
    this._container.className = `mapboxgl-ctrl mapster-list-control` + (this.store_locator ? ' mapster-store-locator' : '') + (window.innerWidth < 768 ? ' mapster-mobile' : '');
    this._container.innerHTML = `<div class="mapster-list-control-content" style="max-height : ${jQuery(this.map._container).height()-100}px">` + this.setHTML(true) + `</div><div class="mapster-list-control-single-content" style="max-height : ${jQuery(this.map._container).height()}px;"></div>`;
    if(window.innerWidth < 768) {
      jQuery(this.map._container).css('overflow', 'visible');
      this._container.style.marginTop = `${jQuery(this.map._container).height()}px`;
      jQuery(this.map._container).after(`<div style="height: ${jQuery(this.map._container).height()}px"></div>`);
      jQuery('.maplibregl-control-container > div, .mapboxgl-control-container > div').width('100%');
      jQuery('.mapboxgl-ctrl-geocoder').width('100%');
    }
    this.addListeners();
    this.map.on('moveend', () => {
      this.setHTML();
    });
    setTimeout(() => {
      if(this.store_locator) {
        jQuery('.mapboxgl-ctrl-geocoder').prependTo('.mapster-store-locator');
      }
    }, 100)
    return this._container;
  }

  onRemove() {
    this._container.parentNode.removeChild(this._container);
    this._map = undefined;
  }

}

/* <fs_premium_only> */
ListControl.prototype.storeLocatorHTMLSaved = ListControl.prototype.storeLocatorHTML;
ListControl.prototype.storeLocatorHTML = function(html, featuresToShow) {
  if(window.params.activated == '1') {
    const helpers = new MapsterHelpers();
  	featuresToShow.forEach(feature => {
  	  let additional_details = feature.data.additional_details;
  	  var days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  	  var day = days[ new Date().getDay() ];
  		if(feature.data.location) {
  		  var location = helpers.makeFeatureJSON(feature.data).features[0];
  		  html += `
  		    <li class="mapster-store-locator-list" data-id="${feature.id}">
  		      <div><span class="mapster-store-locator-list-title">${feature.title}</span></div>
  		      ${additional_details ?
  		        `<div>
  		          ${additional_details.address ? `<a href="https://www.google.com/maps/dir/?api=1&destination=${location.geometry.coordinates[1]},${location.geometry.coordinates[0]}&travelmode=driving" target="_blank"><span class="mapster-select dashicons dashicons-car"></span></a>` : ''}
  		          ${additional_details.phone_number ? `<a href="tel:${additional_details.phone_number}"><span class="mapster-select dashicons dashicons-phone"></span></a>` : ''}
  		          ${additional_details.address ? `<div class="mapster-store-locator-list-address">${additional_details.address.substring(0, 35) + (additional_details.address.length > 35 ? '...' : '')}</div>` : ''}
  		        </div>
  		        <div>
  							${additional_details.hours[day].closed ?
  								`<span class="mapster-store-locator-hours-today">${window.params.strings["Closed"]}</span>`
  							:
  								`<span class="mapster-store-locator-hours-today">${window.params.strings["Open Until"]} ${additional_details.hours[day].close}</span>`
  							}
  		        </div>`
  		      : ''}
  		      <em>${feature.distance ? feature.distance.toFixed(2) + (this.units === 'imperial' ? window.params.strings["Miles"] : window.params.strings["Kilometers"]) : ''}</em>
  		    </li>
  		  `
  		}
  	})
  	return html;
  } else {
    return this.storeLocatorHTMLSaved(html, featuresToShow);
  }
}

ListControl.prototype.getStoreHTMLSaved = ListControl.prototype.getStoreHTML;
ListControl.prototype.getStoreHTML = function(feature) {
  if(window.params.activated == '1') {
    const helpers = new MapsterHelpers();
    let html = '';
    let additional_details = feature.data.additional_details;
    if(additional_details && additional_details.store_locator_fields) {
      var days = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
      var todayIndex = new Date().getDay();
      var day = days[todayIndex];
      if(this.sort_hours_by_day) {
        var splicedElements = days.splice(0, todayIndex);
        days = days.concat(splicedElements);
      }
  	  var location = helpers.makeFeatureJSON(feature.data).features[0];
      html = `
        <div class="mapster-store-locator-item" style="max-height: ${jQuery('.mapster-list-control').parents('.mapster-wp-maps').height() - 100}px; overflow-y : auto;">
          ${feature.data.popup.image_type === 'feature-image' && feature.data.popup.featured_image ? `<img src="${feature.data.popup.featured_image.url}" />` : ''}
          ${feature.data.popup.image_type === 'gallery' && feature.data.popup.images.length > 0 ?
            `<div class="map-sidebar-popup-gallery">
              <div id="mapster-slider" style="height : 150px;">
                <div class="mapster-slider-control_next">></div>
                <div class="mapster-slider-control_prev"><</div>
                <ul>
                  ${feature.data.popup.images.map(imageUrl => {
                    return `<li style="height : 150px; background-image: url(${imageUrl});"> </li>`
                  }).join(' ')}
                </ul>
              </div>
            </div>`
          : ''}
          <div class="mapster-store-locator-results"><span class="dashicons dashicons-arrow-left"></span> ${window.params.strings["Back"]}</div>
          <h3>${feature.title}</h3>
          ${additional_details.address ? `<p class="mapster-store-locator-address">${additional_details.address}</p>` : ''}
          ${additional_details.phone_number ? `<p class="mapster-store-locator-phone-number"><a href="tel:${additional_details.phone_number}"><span class="dashicons dashicons-phone"></span>&nbsp;${additional_details.phone_number}</a></p>` : ''}
  				<div>
  					${additional_details.hours[day].closed ?
  						`<span class="mapster-store-locator-hours-today">${window.params.strings["Closed"]}</span>`
  					:
  						`<span class="mapster-store-locator-hours-today">${window.params.strings["Open Until"]} ${additional_details.hours[day].close}</span>`
  					}
  				</div>
          ${additional_details.address ? `<a href="https://www.google.com/maps/dir/?api=1&destination=${location.geometry.coordinates[1]},${location.geometry.coordinates[0]}&travelmode=driving" target="_blank"><button class="mapster-store-locator-directions">${window.params.strings["Directions"]}</button></a>` : ''}
          ${additional_details.locator_description && additional_details.locator_description !== '' ?
            `
              <div><p>${additional_details.locator_description}</p></div>
            `
          : '' }
          ${additional_details.hours.show_hours ?
            `
              <hr />
              <div class="mapster-store-locator-hoo">
                <h4>${window.params.strings["Hours"]}</h4>
                ${days.map((thisDay, i) => {
                  let dayName = thisDay;
                  if(this.sort_hours_by_day) {
                    dayName = i === 0 ? 'today' : i === 1 ? 'tomorrow' : thisDay;
                  }
  								const dayKey = {
  									sunday : window.params.strings["Sunday"],
  									monday : window.params.strings["Monday"],
  									tuesday : window.params.strings["Tuesday"],
  									wednesday : window.params.strings["Wednesday"],
  									thursday : window.params.strings["Thursday"],
  									friday : window.params.strings["Friday"],
  									saturday : window.params.strings["Saturday"],
  									today : window.params.strings["Today"],
  									tomorrow : window.params.strings["Tomorrow"]
  								}
                  return `
                    <div>
                      <div><p>${dayKey[dayName]}</p></div>
  										${additional_details.hours[thisDay].closed ?
  											`<div><p>${window.params.strings["Closed"]}</p></div>`
  										:
  											`<div><p>${additional_details.hours[thisDay].open} - ${additional_details.hours[thisDay].close}</p></div>`
  										}
                    </div>
                  `
                }).join('')}
              </div>
            `
          : ''}
          ${additional_details.social_media.show_social_media ?
            `
              <hr />
              <div class="mapster-store-locator-social-media">
                ${additional_details.social_media.facebook !== "" ? `<div><a href="${additional_details.social_media.facebook}" target="_blank"><img src="${window.params.directory}images/icons/facebook.png" /></a></div>` : ""}
                ${additional_details.social_media.instagram !== "" ? `<div><a href="${additional_details.social_media.instagram}" target="_blank"><img src="${window.params.directory}images/icons/instagram.png" /></a></div>` : ""}
                ${additional_details.social_media.linkedin !== "" ? `<div><a href="${additional_details.social_media.linkedin}" target="_blank"><img src="${window.params.directory}images/icons/linkedin.png" /></a></div>` : ""}
                ${additional_details.social_media.pinterest !== "" ? `<div><a href="${additional_details.social_media.pinterest}" target="_blank"><img src="${window.params.directory}images/icons/pinterest.png" /></a></div>` : ""}
                ${additional_details.social_media.tiktok !== "" ? `<div><a href="${additional_details.social_media.tiktok}" target="_blank"><img src="${window.params.directory}images/icons/tiktok.png" /></a></div>` : ""}
                ${additional_details.social_media.twitter !== "" ? `<div><a href="${additional_details.social_media.twitter}" target="_blank"><img src="${window.params.directory}images/icons/twitter.png" /></a></div>` : ""}
                ${additional_details.social_media.youtube !== "" ? `<div><a href="${additional_details.social_media.youtube}" target="_blank"><img src="${window.params.directory}images/icons/youtube.png" /></a></div>` : ""}
              </div>
            `
          : ''}
        </div>
      `
      setTimeout(() => {
        if(feature.data.popup.images) {
          const helpers = new MapsterHelpers();
          helpers.initializeSlider(`mapster-sidebar-popup-${feature.data.popup.id}`, feature.data.popup.images.length);
        }
      }, 400);
    }
    return html;
  } else {
    return this.getStoreHTMLSaved(feature);
  }
}
/* </fs_premium_only> */
