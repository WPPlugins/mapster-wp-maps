// Functions used more than once
class MapsterHelpers {

  constructor() {
    this.queuedImages = [];
  }

  isMobile() {
    let isMobile = false;
  	if( /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ) {
  		 isMobile = true;
  	}
    return isMobile;
  }

  formatResponse(responseFromAPI) {
    const featureTypes = ['location', 'line', 'polygon'];
    featureTypes.forEach(featureType => {
      responseFromAPI[featureType + 's'].forEach(feature => {
        this.setObjectProperties(feature, responseFromAPI[featureType + '_template']);
        this.setPopupStyles(feature, responseFromAPI['popup_styles'])
      })
    })
    return new Promise((resolutionFunc) => {
      resolutionFunc(responseFromAPI);
    })
  }

  setPopupStyles(item, popup_styles) {
    if(item.data.popup_style) {
      let popupStyleID = item.data.popup_style;
      let thisStyle = popup_styles.find(popupStyle => popupStyle.id === popupStyleID);
      item.data.popup_style = thisStyle;
    }
  }

  setObjectProperties(item, templateItem) {
    for(var property in templateItem) {
      if(this.isObject(templateItem[property])) {
        if(item[property] == undefined) {
          item[property] = {};
        }
        this.setObjectProperties(item[property], templateItem[property]);
      } else {
        if(item[property] == undefined) {
          item[property] = templateItem[property];
        }
      }
    }
  }

  isObject(variable) {
    if ( typeof variable === 'object' && !Array.isArray(variable) && variable !== null ) {
      return true;
    } else {
      return false;
    }
  }

  makeFeatureJSON(data) {
    let currentFeature = data.line ? data.line : data.location ? data.location : data.polygon ? data.polygon : false;
    let featureJSON = { type : "FeatureCollection", features : [{
      type : "Feature",
      properties : {},
      geometry : {
        type : currentFeature.type,
        coordinates : currentFeature.coordinates
      }
    }]};
    return featureJSON;
  }

  getStyle(map_type) {
    const constants = new MapsterConstants();
    if(map_type.custom_mapbox_style !== '') {
      return map_type.custom_mapbox_style;
    }
    if(map_type.access_token !== '') {
      var styleChoice = map_type.map_tile_style_access_token;
      return constants.returnStyleProviders().find(style => style.id === styleChoice).style;
    } else {
      var styleChoice = map_type.map_tile_style_no_access_token;
      return constants.returnStyleProviders().find(style => style.id === styleChoice).style;
    }
  }

  addMapControl(map, existingControl, enabled, position, controlClass, options = {}) {
    if(existingControl) {
      map.removeControl(existingControl);
    }
    if(enabled) {
      const control = new controlClass(options);
      map.addControl(control, position);
      return control;
    } else {
      return false;
    }
  }

  searchLocalFeatures(query, locations, lines, polygons) {
    var matches = [];
    var currentGeoJSON = { type : "FeatureCollection", features : [] }
    locations.concat(lines.concat(polygons)).forEach(resp => {
      var geoJSON = this.makeFeatureJSON(resp.data)
      currentGeoJSON.features.push(this.makeGeocoderResult(resp, geoJSON));
    })
    currentGeoJSON.features.forEach(feature => {
      var found = false;
      feature.properties.searchableTexts.forEach(text => {
        if(text && (text.toLowerCase().indexOf(query.toLowerCase()) > -1 || query === ' ') && !found) {
          var match = {
            type : "Feature",
            id : feature.properties.id,
            place_name : feature.properties.place_name,
            center : turf.center(feature).geometry.coordinates
          };
          if(feature.geometry.type !== 'Point') {
            match['bbox'] = turf.bbox(feature);
          }
          matches.push(match)
          found = true;
        }
      })
    })
    matches.sort((a, b) => a.place_name > b.place_name ? 1 : -1)
    return matches;
  }

  initializeSlider(popupID, imageNumber) {
    var popupWidth = jQuery(popupID).width();
    jQuery('#mapster-slider').width(popupWidth);
    jQuery('#mapster-slider ul').css({ marginLeft : -1 * popupWidth, width : popupWidth * imageNumber})

    const move = (direction) => {
        jQuery('#mapster-slider ul').animate({
            left: jQuery('#mapster-slider ul li').width() * (direction === 'right' ? -1 : 1)
        }, 200, () => {
            jQuery('#mapster-slider ul li:first-child').appendTo('#mapster-slider ul');
            jQuery('#mapster-slider ul').css('left', '');
        });
    }

    if(!window.sliderClicksInitialized) {
      jQuery(document).on('click', `#mapster-slider .mapster-slider-control_prev`, function() {
        move('left');
      })
      jQuery(document).on('click', `#mapster-slider .mapster-slider-control_next`, function() {
        move('right');
      })
      window.sliderClicksInitialized = true;
    }
  }

  setClustering(map, map_provider, cluster_options, circle_clustering, label_icon_clustering, marker_clustering, markers, locations, lines, polygons, idsToHide) {
    if(label_icon_clustering || circle_clustering) {
      this.doSymbolClustering(map, map_provider, cluster_options, circle_clustering, label_icon_clustering, locations, lines, polygons, idsToHide)
    } else if(marker_clustering) {
      this.doMarkerClustering(map, map_provider, cluster_options, marker_clustering, markers, locations, idsToHide);
    }
	}

  doMarkerClustering(map, map_provider, cluster_options, marker_clustering, markers, locations, idsToHide) {
    this.makeClusters(map, map_provider, cluster_options, ['marker'], locations, [], [], idsToHide)

    map.on('render', () => {
      if (!map.isSourceLoaded('marker')) return;
      const features = map.querySourceFeatures('marker');
      let markersToDisplay = features.filter(feature => feature.properties.id).map(feature => feature.properties.id);
      markers.forEach(marker => {
        if(markersToDisplay.indexOf(marker.mapsterProperties.id) === -1) {
          marker.remove();
        } else {
          marker.addTo(map);
        }
      })
    })
  }

  doSymbolClustering(map, map_provider, cluster_options, circle_clustering, label_icon_clustering, locations, lines, polygons, idsToHide) {
		var clusteringToAdd = [];
		if(label_icon_clustering) {
			clusteringToAdd.push('symbol');
		}
		if(circle_clustering) {
			clusteringToAdd.push('circle');
		}
    this.makeClusters(map, map_provider, cluster_options, clusteringToAdd, locations, lines, polygons, idsToHide)
  }

  makeClusters(map, map_provider, cluster_options, clusteringToAdd, locations, lines, polygons, idsToHide) {
    clusteringToAdd.forEach(clusterType => {
      if(map.getLayer(`${clusterType}-cluster-count`)) {
        map.removeLayer(`${clusterType}-cluster-count`)
      }
      if(map.getLayer(`${clusterType}-clusters`)) {
        map.removeLayer(`${clusterType}-clusters`)
      }
      if(map.getLayer(`${clusterType}-clusters-border`)) {
        map.removeLayer(`${clusterType}-clusters-border`)
      }
      if(map.getLayer(clusterType)) {
        map.removeLayer(clusterType)
      }
      if(map.getSource(clusterType)) {
        try {
          map.removeSource(clusterType)
        } catch (err) {

        }
      }
    })
    clusteringToAdd.forEach(clusterType => {
      if(map.getLayer(clusterType) && map.getSource(clusterType)) {
        map.removeLayer(clusterType);
        map.removeSource(clusterType);
      }
      let geoJSON;
      if(clusterType === 'marker') {
        geoJSON = this.createMarkerGeoJSON(locations);
      } else {
        geoJSON = this.createLayerGeoJSON('location', clusterType, locations, lines, polygons);
      }
      idsToHide = idsToHide ? idsToHide : [];
      var filteredGeoJSONFeatures = geoJSON.features.filter(feature => idsToHide.indexOf(feature.properties.post_id) === -1);
      map.addSource(clusterType, {
        type : "geojson",
        data : {
          type : "FeatureCollection",
          features : filteredGeoJSONFeatures
        },
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 50
      })
      if(clusterType === 'marker') {
        map.addLayer({
          id : clusterType,
          source : clusterType,
          type : 'circle',
          filter: ['!', ['has', 'point_count']],
          paint : { 'circle-radius' : 0 }
        });
      } else {
        var styles = this.getLayerExpressions('location', clusterType==='symbol' ? 'symbol' : 'circle', map_provider);
        map.addLayer({
          id : clusterType,
          source : clusterType,
          type : clusterType,
          filter: ['!', ['has', 'point_count']],
          paint : styles.paint,
          layout : styles.layout
        });
      }
      this.addIcons(map, clusterType, geoJSON);
      let smallClusterColor = '#51bbd6';
      let smallClusterCount = 100;
      let smallClusterRadius = 20;
      let mediumClusterColor = '#f1f075';
      let mediumClusterCount = 750;
      let mediumClusterRadius = 30;
      let largeClusterColor = '#f28cb1';
      let largeClusterRadius = 40;
      /* <fs_premium_only> */
      smallClusterColor = cluster_options ? cluster_options.small_cluster_color : '#51bbd6';
      smallClusterCount = cluster_options ? parseFloat(cluster_options.small_cluster_count) : 100;
      smallClusterRadius = cluster_options ? parseFloat(cluster_options.small_cluster_radius) : 20;
      mediumClusterColor = cluster_options ? cluster_options.medium_cluster_color : '#f1f075';
      mediumClusterCount = cluster_options ? parseFloat(cluster_options.medium_cluster_count) : 750;
      mediumClusterRadius = cluster_options ? parseFloat(cluster_options.medium_cluster_radius) : 30;
      largeClusterColor = cluster_options ? cluster_options.large_cluster_color : '#f28cb1';
      largeClusterRadius = cluster_options ? parseFloat(cluster_options.large_cluster_radius) : 40;
      let smallClusterBorderColor = cluster_options ? cluster_options.small_cluster_border_color : '#51bbd6';
      let smallClusterBorderWidth = cluster_options ? parseFloat(cluster_options.small_cluster_width) : 0;
      let mediumClusterBorderColor = cluster_options ? cluster_options.medium_cluster_border_color : '#f1f075';
      let mediumClusterBorderWidth = cluster_options ? parseFloat(cluster_options.medium_cluster_width) : 0;
      let largeClusterBorderColor = cluster_options ? cluster_options.large_cluster_border_color : '#f28cb1';
      let largeClusterBorderWidth = cluster_options ? parseFloat(cluster_options.large_cluster_width) : 0;
      map.addLayer({
        id: `${clusterType}-clusters-border`,
        type: 'circle',
        source: clusterType,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': [
            'step',
            ['get', 'point_count'],
            smallClusterBorderColor, smallClusterCount,
            mediumClusterBorderColor, mediumClusterCount,
            largeClusterBorderColor
          ],
          'circle-radius': [
            'step',
            ['get', 'point_count'],
            smallClusterRadius+smallClusterBorderWidth, smallClusterCount,
            mediumClusterRadius+mediumClusterBorderWidth, mediumClusterCount,
            largeClusterRadius+largeClusterBorderWidth
          ]
        }
      });
      /* </fs_premium_only> */
      map.addLayer({
        id: `${clusterType}-clusters`,
        type: 'circle',
        source: clusterType,
        filter: ['has', 'point_count'],
        paint: {
          'circle-color': [
            'step',
            ['get', 'point_count'],
            smallClusterColor, smallClusterCount,
            mediumClusterColor, mediumClusterCount,
            largeClusterColor
          ],
          'circle-radius': [
            'step',
            ['get', 'point_count'],
            smallClusterRadius, smallClusterCount,
            mediumClusterRadius, mediumClusterCount,
            largeClusterRadius
          ]
        }
      });
      map.addLayer({
        id: `${clusterType}-cluster-count`,
        type: 'symbol',
        source: clusterType,
        filter: ['has', 'point_count'],
        layout: {
          'text-field': '{point_count_abbreviated}',
          'text-font': map_provider === 'mapbox' ? ['DIN Offc Pro Medium', 'Arial Unicode MS Bold'] : ['Open Sans Regular'],
          'text-size': 12
        }
      });
      map.on('click', `${clusterType}-clusters`, (e) => {
        const features = map.queryRenderedFeatures(e.point, { layers: [`${clusterType}-clusters`] });
        const clusterId = features[0].properties.cluster_id;
        map.getSource(clusterType).getClusterExpansionZoom(clusterId, (err, zoom) => {
          map.easeTo({
            center: features[0].geometry.coordinates,
            zoom: zoom+1
          });
        });
      });
    })
  }

  makeGeocoderResult(resp, geoJSON) {
    var thisFeature = geoJSON.features[0];
    thisFeature.properties = {
      searchableTexts : [
        resp.data.popup ? resp.data.popup.header_text : '',
        resp.data.popup ? resp.data.popup.body_text : '',
        resp.title,
        resp.content
      ],
      id : resp.id,
      place_name : resp.title
    }
    return thisFeature;
  }

  modifyDropdown(geocoder) {
    geocoder.container.classList.add("mapster-maps-dropdown")
    const caret = `<svg viewBox="0 0 32 32" class="mapboxgl-ctrl-geocoder--icon mapboxgl-ctrl-geocoder--icon-search" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M24 11.305l-7.997 11.39L8 11.305z"/>
    </svg>`
    jQuery('.mapster-maps-dropdown').find('.mapboxgl-ctrl-geocoder--icon.mapboxgl-ctrl-geocoder--icon-search').replaceWith(caret)
    jQuery('.mapster-maps-dropdown').find('.mapboxgl-ctrl-geocoder--input').wrap('<div class="input-wrapper"></div>')
    jQuery('.mapster-maps-dropdown').find('.mapboxgl-ctrl-geocoder--input').attr('disabled', true)

    jQuery(document).on('click', '.mapster-maps-dropdown .input-wrapper', () => {
      geocoder.setInput('')
      jQuery('.suggestions-wrapper .suggestions li').removeClass('active');
    })
    jQuery(document).on('click', '.mapboxgl-ctrl-geocoder--icon.mapboxgl-ctrl-geocoder--icon-close', () => {
      geocoder.clear()
      jQuery('.suggestions-wrapper .suggestions').hide();
    })
  }

  openExternalLink(feature) {
    if(feature && feature.data.click_link && feature.data.click_link.url) {
      if(feature.data.click_link.open_link_in_new_tab) {
        window.open(feature.data.click_link.url);
      } else {
        window.open(feature.data.click_link.url, "_self");
      }
    }
  }

  getMapBounds(locations, lines, polygons) {
    var bigGeoJSON = { type : "FeatureCollection", features : [] }
    var iterator = [ ['location', locations], ['line', lines], ['polygon', polygons] ]
    iterator.forEach(featureGroup => {
      featureGroup[1].forEach(feature => {
        var thisGeoJSON = this.makeFeatureJSON(feature.data);
        bigGeoJSON.features.push(thisGeoJSON.features[0]);
      })
    })
    if(bigGeoJSON.features.length > 0) {
      var bbox = turf.bbox(bigGeoJSON);
      return bbox;
    }
    return null;
  }

  /* interactions */
  openStoreLocatorClick(store_locator_options, post_id) {
    if(store_locator_options.enable) {
      jQuery(`.mapster-store-locator-list[data-id="${post_id}"]`).click();
    }
  }

  openSidebarClick(store_locator_options, open_popups_in_sidebar, clickedFeature, post_id) {
    if(!store_locator_options.enable && open_popups_in_sidebar) {
      this.setSidebarHTML(clickedFeature.data, post_id)
    }
  }

  openPopup(map, mapLibrary, clickedPopup, thisPost, lngLat, store_locator_options, open_popups_in_sidebar) {
    if(!store_locator_options.enable && !open_popups_in_sidebar) {
  		if(clickedPopup) {
  			clickedPopup.remove()
  		}
      if(thisPost.data.popup_style) {
    		let newPopup = new mapLibrary.Popup(this.returnPopupOptions(thisPost.data))
    			.setLngLat(lngLat)
    			.setHTML(this.getPopupHTML(thisPost.id, thisPost.data))
    			.addTo(map);
        return newPopup;
      }
    }
	}

  mouseIsNear(element, distance, event) {
    if(element && element.offset()) {
      var left = element.offset().left - distance,
          top = element.offset().top - distance,
          right = left + element.width() + 2*distance,
          bottom = top + element.height() + 2*distance,
          x = event.pageX,
          y = event.pageY;

      return ( x > left && x < right && y > top && y < bottom );
    } else {
      return false;
    }
  }

  getPopupHTML(id, popupData) {
    var style = this.getPopupStyle(popupData);
    var css = this.returnPopupCSS(popupData);
    var layout = this.returnPopupLayout(popupData);
    var content = this.returnPopupContent(popupData);
    var html = this.returnPopupHTML(popupData);

    if(layout.enable_image && content.image_type === 'gallery') {
      setTimeout(() => {
        this.initializeSlider(`mapster-popup-${popupData.popup_style.id}`, content.images.length);
      }, 400);
    }

    return (`
      <style>${style}</style>
      ${layout.use_custom_css ? `<style>${css.css_editor.replace(/#mapster-popup/g, '#mapster-popup'+`-${popupData.popup_style.id}`)}</style>` : ''}
      ${layout.use_custom_html ?
        this.replaceHTMLValues(html.html_editor, content) :
      `<div id="mapster-popup-${popupData.popup_style.id}" class="map-popup-background ${layout.popup_class} mapster-feature-popup-${id}">
          ${layout.enable_header ?
            `<div class="map-popup-header">
              <h2>${content.header_text}</h2>
            </div>`
          : ''}
          ${layout.enable_image && content.image_type === 'feature-image' ?
            `<div class="map-popup-image"></div>`
          : ''}
          ${layout.enable_image && content.image_type === 'gallery' ?
            `<div class="map-popup-gallery">
              <div id="mapster-slider" style="height : ${css.image_height}px;">
                <div class="mapster-slider-control_next">></div>
                <div class="mapster-slider-control_prev"><</div>
                <ul>
                  ${content.images.map(imageUrl => {
                    return `<li style="height : ${css.image_height}px; background-image: url(${imageUrl});"> </li>`
                  }).join(' ')}
                </ul>
              </div>
            </div>`
          : ''}
          ${layout.enable_body ?
            `<div class="map-popup-body">
              <p>${content.body_text}</p>
            </div>`
          : ''}
          ${layout.enable_footer ?
            `<div class="map-popup-footer">
              ${content.button_action === 'do-nothing' ?
                `<button class="map-popup-footer-button">${content.button_text}</button>`
              : ''}
              ${content.button_action === 'to-post' ?
                `<button class="map-popup-footer-button" onclick="${content.open_link_in_new_tab ? `window.open('${popupData.popup.permalink}', '_blank');` : `window.open('${popupData.popup.permalink}', '_self');`}">
                  ${content.button_text}
                 </button>`
              : ''}
              ${content.button_action === 'to-link' ?
                `<button class="map-popup-footer-button" onclick="${content.open_link_in_new_tab ? `window.open('${content.button_url}', '_blank');` : `window.open('${content.button_url}', '_self');`}">
                  ${content.button_text}
                 </button>`
              : ''}
              ${content.button_action === 'to-modal' ?
                `<button class="map-popup-footer-button mapster-button-modal-open">
                  ${content.button_text}
                 </button>
                 <div class="mapster-modal-content-in-popup">${content.modal_details}</div>`
              : ''}
            </div>`
          : ''}
        </div>`
      }
    `)
  }

  getPopupStyle(popupData) {
    var css = this.returnPopupCSS(popupData)
    var layout = this.returnPopupLayout(popupData);
    var content = this.returnPopupContent(popupData);
    var id = popupData.popup_style.id;

    var style = `
      .mapboxgl-popup .mapboxgl-popup-content, .maplibregl-popup .maplibregl-popup-content {
        padding: 0px;
        background: none;
        border: none;
        border-radius: none;
        box-shadow: none;
      }
      #mapster-popup-${id}.map-popup-background {
        background : ${css.background};
        text-align : ${css.align};
        border-radius: 3px;
        box-shadow: 0 1px 2px rgb(0 0 0 / 10%);
      }
      #mapster-popup-${id} .map-popup-header {
        background : ${css.header};
        padding: 10px;
      }
      #mapster-popup-${id} .map-popup-header h2 {
        all : revert;
        color : ${css.header_text};
        font-weight: bold;
        margin: 0;
        padding: 0;
      }
      #mapster-popup-${id} .map-popup-image {
        background-image : url(${content.featured_image ? content.featured_image['url'] : ''});
        background-position : center center;
        background-size: cover;
        height : ${css.image_height}px;
        width: 100%;
      }
      #mapster-popup-${id} .map-popup-body {
        margin-top: -1px;
        background : ${css.body};
        padding: 10px;
        color : ${css.body_text};
      }
      #mapster-popup-${id} .map-popup-body p {
        padding: 0px;
        margin: 0px;
      }
      #mapster-popup-${id} .map-popup-footer {
        margin-top: -1px;
        background : ${css.footer};
        padding: 10px;
      }
      #mapster-popup-${id} .map-popup-footer .map-popup-footer-button {
        all : revert;
        background : ${css.button};
        border-color: ${css.button};
        color : ${css.button_text};
        padding: 5px;
        text-decoration: none;
        text-shadow: none;
      }
      #mapster-popup-${id} .map-popup-footer .map-popup-footer-button:hover {
        cursor: pointer;
        filter: brightness(1.15);
      }
			.mapboxgl-popup.mapboxgl-popup-anchor-top .mapboxgl-popup-tip, .maplibregl-popup.maplibregl-popup-anchor-top .maplibregl-popup-tip,
			.mapboxgl-popup.mapboxgl-popup-anchor-top-left .mapboxgl-popup-tip, .maplibregl-popup.maplibregl-popup-anchor-top-left .maplibregl-popup-tip,
			.mapboxgl-popup.mapboxgl-popup-anchor-top-right .mapboxgl-popup-tip, .maplibregl-popup.maplibregl-popup-anchor-top-right .maplibregl-popup-tip {
        border-bottom-color : ${css.pointer};
        display : ${layout.enable_pointer ? 'block' : 'none'};
      }
			.mapboxgl-popup.mapboxgl-popup-anchor-right .mapboxgl-popup-tip, .maplibregl-popup.maplibregl-popup-anchor-right .maplibregl-popup-tip {
				border-left-color : ${css.pointer};
        display : ${layout.enable_pointer ? 'block' : 'none'};
			}
			.mapboxgl-popup.mapboxgl-popup-anchor-left .mapboxgl-popup-tip, .maplibregl-popup.maplibregl-popup-anchor-left .maplibregl-popup-tip {
				border-right-color : ${css.pointer};
        display : ${layout.enable_pointer ? 'block' : 'none'};
			}
			.mapboxgl-popup.mapboxgl-popup-anchor-bottom .mapboxgl-popup-tip, .maplibregl-popup.maplibregl-popup-anchor-bottom .maplibregl-popup-tip,
			.mapboxgl-popup.mapboxgl-popup-anchor-bottom-left .mapboxgl-popup-tip, .maplibregl-popup.maplibregl-popup-anchor-bottom-left .maplibregl-popup-tip,
			.mapboxgl-popup.mapboxgl-popup-anchor-bottom-right .mapboxgl-popup-tip, .maplibregl-popup.maplibregl-popup-anchor-bottom-right .maplibregl-popup-tip {
        border-top-color : ${css.pointer};
        display : ${layout.enable_pointer ? 'block' : 'none'};
      }
    `;
    return style;
  }

  setSidebarHTML(popupData, post_id) {
    var jQueryID = '#mapster-wp-maps-'+post_id;

    jQuery('.mapster-sidebar-popup').remove();

    var mapHeight = jQuery(jQueryID).height();
    var mapWidth = jQuery(jQueryID).width();
    var style = this.getPopupStyle(popupData);
    var css = this.returnPopupCSS(popupData);
    var layout = this.returnPopupLayout(popupData);
    var content = this.returnPopupContent(popupData);

    if(layout.enable_image && content.image_type === 'gallery') {
      setTimeout(() => {
        this.initializeSlider(`mapster-sidebar-popup-${popupData.popup_style.id}`, content.images.length);
      }, 400);
    }

    jQuery(document).on('click', '.mapster-sidebar-popup-exit', () => {
      jQuery('.mapster-sidebar-popup').remove();
    });

    const sidebarHTML = `
      <style>${style.replace(/-popup/g, '-sidebar-popup')}</style>
      ${layout.use_custom_css ? `<style>${css.css_editor.replace(/#mapster-popup/g, '#mapster-popup'+`-${popupData.popup_style.id}`)}</style>` : ''}
      <div id="mapster-sidebar-popup-${popupData.popup_style.id}" class="mapster-sidebar-popup" style="min-width: 100px; min-height: ${mapHeight/2}px; max-height: ${mapHeight}px; max-width: ${mapWidth/4 < 250 ? 250 : mapWidth/4}px;">
        ${`<div class="mapster-sidebar-popup-exit">&#10006;</div>`}
        ${layout.enable_header ?
          `<div class="map-sidebar-popup-header">
            <h2>${content.header_text}</h2>
          </div>`
        : ''}
        ${layout.enable_image && content.image_type === 'feature-image' ?
          `<div class="map-sidebar-popup-image"></div>`
        : ''}
        ${layout.enable_image && content.image_type === 'gallery' ?
          `<div class="map-sidebar-popup-gallery">
            <div id="mapster-slider" style="height : ${css.image_height}px;">
              <div class="mapster-slider-control_next">></div>
              <div class="mapster-slider-control_prev"><</div>
              <ul>
                ${content.images.map(imageUrl => {
                  return `<li style="height : ${css.image_height}px; background-image: url(${imageUrl});"> </li>`
                }).join(' ')}
              </ul>
            </div>
          </div>`
        : ''}
        ${layout.enable_body ?
          `<div class="map-sidebar-popup-body">
            <p>${content.body_text}</p>
          </div>`
        : ''}
        ${layout.enable_footer ?
          `<div class="map-sidebar-popup-footer">
            ${content.button_action === 'do-nothing' ?
              `<button class="map-sidebar-popup-footer-button">${content.button_text}</button>`
            : ''}
            ${content.button_action === 'to-post' ?
              `<button class="map-sidebar-popup-footer-button" onclick="${content.open_link_in_new_tab ? `window.open('${popupData.popup.permalink}', '_blank');` : `window.open('${popupData.popup.permalink}', '_self');`}">
                ${content.button_text}
               </button>`
            : ''}
            ${content.button_action === 'to-link' ?
              `<button class="map-sidebar-popup-footer-button" onclick="${content.open_link_in_new_tab ? `window.open('${content.button_url}', '_blank');` : `window.open('${content.button_url}', '_self');`}">
                ${content.button_text}
               </button>`
            : ''}
            ${content.button_action === 'to-modal' ?
              `<button class="map-sidebar-popup-footer-button mapster-button-modal-open">
                ${content.button_text}
               </button>
               <div class="mapster-modal-content-in-popup">${content.modal_details}</div>`
            : ''}
          </div>`
        : ''}
      </div>
    `
    jQuery(jQueryID).append(sidebarHTML);
  }

	replaceHTMLValues(html, content) {
		let htmlToReturn;
		/* <fs_premium_only> */
		htmlToReturn = html.replace(/\{[header\}]+\}/g, content.header_text);
		htmlToReturn = htmlToReturn.replace(/\{[image_url\}]+\}/g, content.featured_image ? content.featured_image['url'] : '');
		htmlToReturn = htmlToReturn.replace(/\{[content\}]+\}/g, content.body_text);
		htmlToReturn = htmlToReturn.replace(/\{[button_link\}]+\}/g, content.button_url);
		htmlToReturn = htmlToReturn.replace(/\{[button_text\}]+\}/g, content.button_text);
		/* </fs_premium_only> */
		return htmlToReturn;
	}

  returnPopupHTML(popupData) {
    return {
			html_editor : popupData.popup_style.html_editor
		}
	}

  returnPopupContent(popupData) {
    return {
      header_text : popupData.popup.header_text,
      image_type : popupData.popup.image_type,
      featured_image : popupData.popup.featured_image,
      images : popupData.popup.images,
      body_text : popupData.popup.body_text,
      button_text : popupData.popup.button_text,
      button_action : popupData.popup.button_action,
      button_url : popupData.popup.button_url,
      modal_details : popupData.popup.modal_details,
      open_link_in_new_tab : popupData.popup.open_link_in_new_tab,
    }
  }

  returnPopupLayout(popupData) {
    return {
      enable_header : popupData.popup_style.enable_header,
      enable_image : popupData.popup_style.enable_image,
      enable_body : popupData.popup_style.enable_body,
      enable_footer : popupData.popup_style.enable_footer,
      enable_pointer : popupData.popup_style.enable_pointer,
      use_custom_css : popupData.popup_style.use_custom_css,
      use_custom_html : popupData.popup_style.use_custom_html,
			popup_class : popupData.popup_style.popup_class,
    }
  }

  returnPopupOptions(popupData) {
    return {
      closeButton : popupData.popup_style.close_button,
      closeOnClick : popupData.popup_style.close_on_click,
      closeMapMove : popupData.popup_style.close_on_map_move,
      maxWidth : popupData.popup_style.max_width + 'px'
    }
  }

  returnPopupCSS(popupData) {
    return {
      background : popupData.popup_style.background,
      header : popupData.popup_style.header,
      image_height : popupData.popup_style.image_height,
      body : popupData.popup_style.body,
      footer : popupData.popup_style.footer,
      button : popupData.popup_style.button,
      pointer : popupData.popup_style.pointer,
      header_text : popupData.popup_style.header_text,
      body_text : popupData.popup_style.body_text,
      button_text : popupData.popup_style.button_text,
      align : popupData.popup_style.align,
      css_editor : popupData.popup_style.css_editor,
      max_width : popupData.popup_style.max_width
    }
  }

  /*
    CREATING GEOJSONS
  */
	getMarkerStyles(resp) {
		var data = resp.data;
    return {
			color : data.marker.color,
			scale : parseFloat(data.marker.scale)/100,
			rotation : parseFloat(data.marker.rotation),
			anchor : data.marker.anchor
		}
	}

  getLayerExpressions(type, layerType, map_provider) {
		if(type === 'line') {
			return {
				layout : {},
				paint : {
					'line-color' : ['case',
              ['boolean', ['feature-state', 'hover'], false], ['get', 'hover_effects_hover_color'],
              ['has', 'color'],  ['get', 'color'],
            '#000'],
					'line-opacity' : ['case',
              ['boolean', ['feature-state', 'hover'], false], ["/", ["to-number", ['get', 'hover_effects_hover_opacity']], 100],
              ['has', 'opacity'], ["/", ["to-number", ['get', 'opacity']], 100],
            1],
					'line-width' : ['case',
              ['boolean', ['feature-state', 'hover'], false], ["to-number", ['get', 'hover_effects_hover_width']],
              ['has', 'width'], ["to-number", ['get', 'width']],
            2],
					'line-dasharray' : map_provider === 'mapbox' ? ['case', ['==', true, ["to-boolean", 'dashed_line']], ["get", "dash_properties_line_dash_array"], ["literal", [1, 0]]] : [1, 0]
				}
			}
		}

		if(type === 'polygon') {
			if(layerType === 'fill') {
  			return {
  				layout : {},
  				paint : {
  					'fill-color' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ['get', 'hover_effects_hover_color'],
                ['has', 'color'], ['get', 'color'],
              '#000'],
  					'fill-opacity' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ["/", ["to-number", ['get', 'hover_effects_hover_opacity']], 100],
                ['has', 'opacity'], ["/", ["to-number", ['get', 'opacity']], 100],
              1],
            'fill-outline-color' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ['get', 'hover_effects_hover_outline-color'],
                ['has', 'outline-color'],  ['get', 'outline-color'],
              'rgba(0,0,0,0)'],
  				}
  			}
      }
			if(layerType === 'fill-extrusion') {
  			return {
  				layout : {},
  				paint : {
  					'fill-extrusion-color' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ['get', 'hover_effects_hover_color'],
                ['has', 'color'], ['get', 'color'],
              '#000'],
  					'fill-extrusion-opacity' : 0.75,
  					// 'fill-extrusion-opacity' : ['case',
            //     ['boolean', ['feature-state', 'hover'], false], ["/", ["to-number", ['get', 'hover_effects_hover_opacity']], 100],
            //     ['has', 'opacity'], ["/", ["to-number", ['get', 'opacity']], 100],
            //   1],
  					'fill-extrusion-base' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ["/", ["to-number", ['get', '3d_polygon_base']], 100],
                ['has', '3d_polygon_base'], ["to-number", ['get', '3d_polygon_base']],
              0],
  					'fill-extrusion-height' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ["to-number", ['get', '3d_polygon_height']],
                ['has', '3d_polygon_height'], ["to-number", ['get', '3d_polygon_height']],
              0],
  				}
  			}
      }
		}

		if(type === 'location') {
			if(layerType === 'circle') {
				return {
					layout : {},
					paint : {
						'circle-color' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ['get', 'circle_hover_effects_hover_color'],
                ['has', 'circle_color'], ['get', 'circle_color'],
              '#000'],
						'circle-opacity' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ["/", ["to-number", ['get', 'circle_hover_effects_hover_opacity']], 100],
                ['has', 'circle_opacity'], ["/", ["to-number", ['get', 'circle_opacity']], 100],
              1],
						'circle-radius' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ["to-number", ['get', 'circle_hover_effects_hover_radius']],
                ['has', 'circle_radius'], ["to-number", ['get', 'circle_radius']],
              0],
						'circle-stroke-width' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ["to-number", ['get', 'circle_hover_effects_hover_stroke-width']],
                ['has', 'circle_stroke-width'], ["to-number", ['get', 'circle_stroke-width']],
              0],
						'circle-stroke-color' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ['get', 'circle_hover_effects_hover_stroke-color'],
                ['has', 'circle_stroke-color'], ['get', 'circle_stroke-color'],
              '#000'],
						'circle-stroke-opacity' : ['case',
                ['boolean', ['feature-state', 'hover'], false], ["/", ["to-number", ['get', 'circle_hover_effects_hover_stroke-opacity']], 100],
                ['has', 'circle_stroke-opacity'], ["/", ["to-number", ['get', 'circle_stroke-opacity']], 100],
              1],
					}
				}
			}
			if(layerType === 'symbol') {
				return {
					layout : {
						'text-field' : ['case', ['has', 'label_text_properties_text-field'], ['get', 'label_text_properties_text-field'], 'New Text'],
						'text-font' : ['case',
              ['==', 'Open Sans Regular', ['get', 'label_text_properties_text-font']], ["literal", ["Open Sans Regular"]],
              ['==', 'Open Sans Bold', ['get', 'label_text_properties_text-font']], ["literal", ["Open Sans Bold"]],
              ['==', 'Open Sans Italic', ['get', 'label_text_properties_text-font']], ["literal", ["Open Sans Italic"]],
              ['==', 'Klokantech Noto Sans Regular', ['get', 'label_text_properties_text-font']], ["literal", ["Klokantech Noto Sans Regular"]],
              ['==', 'Klokantech Noto Sans Bold', ['get', 'label_text_properties_text-font']], ["literal", ["Klokantech Noto Sans Bold"]],
              ['==', 'Klokantech Noto Sans Italic', ['get', 'label_text_properties_text-font']], ["literal", ["Klokantech Noto Sans Italic"]],
              ['==', 'Metropolis', ['get', 'label_text_properties_text-font']], ["literal", ["Metropolis"]],
              ['==', 'Metropolis Bold', ['get', 'label_text_properties_text-font']], ["literal", ["Metropolis Bold"]],
              ['==', 'Metropolis Regular Italic', ['get', 'label_text_properties_text-font']], ["literal", ["Metropolis Regular Italic"]],
              ["literal", ["Open Sans Regular"]]
            ],
						'text-rotate' : ['case', ['has', 'label_text_properties_text-rotate'], ["to-number", ['get', 'label_text_properties_text-rotate']], 0],
						'text-size' : ['case',
              ['==', false, ['get', 'label_label_on']], 0,
              ['has', 'label_text_properties_text-size'], ["to-number", ['get', 'label_text_properties_text-size']], 16],
						'icon-size' : ['case',
              ['==', false, ['get', 'icon_icon_on']], 0,
              ['has', 'icon_icon_properties_icon-size'], ["/", ["to-number", ['get', 'icon_icon_properties_icon-size']], 100], 1],
            'icon-rotate' : ['case', ['has', 'icon_icon_properties_icon-rotate'], ["to-number", ['get', 'icon_icon_properties_icon-rotate']], 0],
						'icon-allow-overlap' : true,
						'icon-ignore-placement' : true,
            'icon-anchor' : ['case', ['has', 'icon_icon_properties_icon-anchor'], ['get', 'icon_icon_properties_icon-anchor'], 'center'],
						'icon-offset' : ['case', ['has', 'icon_icon_properties_offset_array'], ["get", "icon_icon_properties_offset_array"], ["literal", [0, 0]]],
						'text-offset' : ['case', ['has', 'label_text_properties_offset_array'], ["get", "label_text_properties_offset_array"], ["literal", [0, 0]]]
					},
					paint : {
						'text-color' : ['case', ['has', 'label_text_properties_text-color'], ['get', 'label_text_properties_text-color'], '#000000'],
						'text-halo-width' : ['case', ['has', 'label_text_properties_text-halo-width'], ["to-number", ['get', 'label_text_properties_text-halo-width']], 1],
						'text-halo-color' : ['case', ['has', 'label_text_properties_text-halo-color'], ['get', 'label_text_properties_text-halo-color'], '#FFFFFF'],
						'text-halo-blur' : ['case', ['has', 'label_text_properties_text-halo-blur'], ["/", ["to-number", ['get', 'label_text_properties_text-halo-blur']], 100], 1],
						'text-opacity' : ['case', ['has', 'label_text_properties_text-opacity'], ["/", ["to-number", ['get', 'label_text_properties_text-opacity']], 100], 1],
						'icon-opacity' : ['case', ['has', 'icon_icon_properties_icon-opacity'], ["/", ["to-number", ['get', 'icon_icon_properties_icon-opacity']], 100], 1]
					}
				}
			}
    }
  }

  addIcons(map, layerType, geoJSON) {
    if(layerType === 'symbol') {
      geoJSON.features.forEach(feature => {
        if(feature.properties.icon_icon_on) {
          if(feature.properties['icon_icon_properties_icon-image_url']) {
            this.addNewIcon(map, feature.properties['icon_icon_properties_icon-image_url'], feature.properties['icon_icon_properties_icon-image_id'], () => {
              map.setLayoutProperty(`symbol`, 'icon-image', ['case', ['has', 'icon_icon_properties_icon-image_id'], ["concat", "icon-image-", ['get', 'icon_icon_properties_icon-image_id']], 'none'])
            })
          }
        }
      })
    }
  }

  addNewIcon(map, url, id, callback) {
    if(this.queuedImages.indexOf(`icon-image-${id}`) > -1) {
			callback()
      return;
    } else {
      this.queuedImages.push(`icon-image-${id}`);
    }
		if(!url) {
			callback()
		}
    if(window.location.protocol === 'https:' && url.indexOf('http://') > -1) {
      url = url.replace('http', 'https');
    }
    var img = new Image();
    img.src = url;
    img.crossOrigin = ''
    img.onload = function() {
			if(!map.loaded()) {
				map.once('idle', () => {
					if(map.hasImage(`icon-image-${id}`)) {
						map.updateImage(`icon-image-${id}`, img);
					} else {
						map.addImage(`icon-image-${id}`, img)
					}
					callback()
				})
			} else {
				if(map.hasImage(`icon-image-${id}`)) {
					map.updateImage(`icon-image-${id}`, img);
				} else {
					map.addImage(`icon-image-${id}`, img)
				}
				callback()
			}
    }
	}

	createLayerGeoJSON(type, layerType, locations, lines, polygons) {
		var geoJSON = { type : "FeatureCollection", features : [] }
    let currentFeatureSet = type === 'line' ? lines : type === 'location' ? locations : type === 'polygon' ? polygons : [];
		currentFeatureSet.forEach(resp => {
			if(resp.data[type] && layerType === this.getLayerType(type, resp.data)) {
				var thisGeoJSON = this.makeFeatureJSON(resp.data);
				if(thisGeoJSON.features[0]) {
					var featureWithProperties = this.makeFeatureWithProperties(resp, thisGeoJSON.features[0]);
					geoJSON.features.push(featureWithProperties);
				}
			}
		})
		return geoJSON;
	}

  createMarkerGeoJSON(locations) {
		var geoJSON = { type : "FeatureCollection", features : [] }
    geoJSON.features = locations.filter(location => location.data.location_style === 'marker').map(location => { return {
      type : "Feature",
      properties : location,
      geometry : location.data.location
    }})
		return geoJSON;
  }

  makeFeatureWithProperties(resp, feature) {
		var newFeature = JSON.parse(JSON.stringify(feature));
		newFeature.id = resp.id;
		newFeature.properties.post_id = resp.id;
		for(var prop in resp.data) {
			if(['polygon', 'line', 'location', 'popup', 'popup_style'].indexOf(prop) === -1) {
				this.assignToProperty(newFeature, resp.data, prop)
			}
		}
		if(newFeature.properties['dash_properties_dash_length']) {
			newFeature.properties.dash_properties_line_dash_array = [ parseFloat(newFeature.properties['dash_properties_dash_length']), parseFloat(newFeature.properties['dash_properties_gap_length']) ]
		}
		if(newFeature.properties['label_text_properties_text-translate-x']) {
			newFeature.properties['label_text_properties_offset_array'] = [ parseFloat(newFeature.properties['label_text_properties_text-translate-x']), parseFloat(newFeature.properties['label_text_properties_text-translate-y']) ]
		}
		if(newFeature.properties['icon_icon_properties_icon-translate-x']) {
			newFeature.properties['icon_icon_properties_offset_array'] = [ parseFloat(newFeature.properties['icon_icon_properties_icon-translate-x']), parseFloat(newFeature.properties['icon_icon_properties_icon-translate-y']) ]
		}
		return newFeature;
	}

  assignToProperty(feature, data, prop, prevPropName) {
		if(typeof data[prop] === 'object') {
			for(var thisProp in data[prop]) {
				this.assignToProperty(feature, data[prop], thisProp, prevPropName ? prevPropName + '_' + prop : prop)
			}
		} else {
			var newPropName = prevPropName ? prevPropName + '_' + prop : prop;
			feature.properties[newPropName] = data[prop];
		}
	}

  getLayerType(type, data) {
		if(type === 'line') {
			return 'line'
		}
		if(type === 'polygon') {
			if(!data.polygon_style || data.polygon_style === 'fill') {
		     return 'fill'
      }
			if(data.polygon_style === 'fill-extrusion') {
		     return 'fill-extrusion'
      }
		}
		if(type === 'location') {
			if(data.location_style === 'circle') {
				return 'circle'
			}
			if(data.location_style === 'label') {
				return 'symbol'
			}
		}
	}

}
