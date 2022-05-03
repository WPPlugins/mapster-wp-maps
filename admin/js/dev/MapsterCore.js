class MapsterCore {

  constructor() {
  }

  getPostData({ post_id, single_feature_id }) {
    const helpers = new MapsterHelpers();
    let singleFeatureQueryString = single_feature_id ? `&single_feature_id=${single_feature_id}` : '';
    let response = fetch(`${window.params.rest_url}mapster-wp-maps/map?id=${post_id}${singleFeatureQueryString}`).then(resp => resp.json()).then(response => helpers.formatResponse(response));
    return response;
  }

  getFeaturesAdmin({ locations_ids, lines_ids, polygons_ids, cats }) {
    const mergedIds = locations_ids.concat(lines_ids.concat(polygons_ids));
    const response = fetch(`${window.params.rest_url}mapster-wp-maps/features?ids=${JSON.stringify(mergedIds)}&categories=${JSON.stringify(cats)}`).then(resp => resp.json());
    return response;
  }

  sortLocations({ adminFeatures }) {
    return adminFeatures.filter(feature => feature.data.location);
  }
  sortLines({ adminFeatures }) {
    return adminFeatures.filter(feature => feature.data.line);
  }
  sortPolygons({ adminFeatures }) {
    return adminFeatures.filter(feature => feature.data.polygon);
  }

  doClustering({ map, map_provider, cluster_options, circle_clustering, label_icon_clustering, marker_clustering, markers, locations, lines, polygons, idsToHide }) {
    const helpers = new MapsterHelpers();
    helpers.setClustering(map, map_provider, cluster_options, circle_clustering, label_icon_clustering, marker_clustering, markers, locations, lines, polygons, idsToHide)
  }

  loadCustomScripts({ map, javascript, locations, lines, polygons }) {
		if(javascript) {
      if(window[javascript]) {
  			var functionToRun = window[javascript];
  			var mergedPublicResponse = locations.concat(lines.concat(polygons))
  			functionToRun(map, mergedPublicResponse);
      }
		}
	}

  setMapStyle({ map, map_type }) {
    const helpers = new MapsterHelpers();
		map.setStyle(helpers.getStyle(map_type))
  }

  loadProjection({ map, map_provider, projection }) {
    if(map_provider === 'mapbox') {
      map.setProjection({
        name: projection,
        center: [0, 30],
        parallels: [30, 30]
      });
    }
  }

  loadTerrain({ map, map_provider, terrain }) {
    if(map_provider === 'mapbox') {
      if(terrain) {
        map.addSource('mapbox-dem', {
          'type': 'raster-dem',
          'url': 'mapbox://mapbox.mapbox-terrain-dem-v1',
          'tileSize': 512,
          'maxzoom': 14
        });
        map.setTerrain({ 'source': 'mapbox-dem', 'exaggeration': 1.5 });
        map.addLayer({
          'id': 'sky',
          'type': 'sky',
          'paint': {
            'sky-type': 'atmosphere',
            'sky-atmosphere-sun': [0.0, 0.0],
            'sky-atmosphere-sun-intensity': 15
          }
        });
      } else {
        if(map.getLayer('sky')) {
          map.removeLayer('sky')
        }
        map.setTerrain(null);
        if(map.getSource('mapbox-dem')) {
          map.removeSource('mapbox-dem')
        }
      }
    }
  }

  layerClick({ map, interactivity, clickedEvent, locations, lines, polygons}) {
    if(interactivity) {
      var features = map.queryRenderedFeatures(clickedEvent.point, { layers : [ 'symbol', 'circle', 'line', 'fill' ] });
      if(features[0]) {
        if(features[0].layer.id !== 'fill' || (features[0].layer.id === 'fill' && features[0].layer.paint['fill-opacity'] !== 0)) {
          const thisPost = locations.concat(lines.concat(polygons)).find(feature => feature.id === features[0].properties.post_id);
          return thisPost;
        }
      }
      return false;
    }
    return false;
  }

  storeLocatorClick({ clickedFeature, store_locator_options }) {
    const helpers = new MapsterHelpers();
    if(clickedFeature && clickedFeature.data.enable_popup && (clickedFeature.data.interaction === 'click' || (helpers.isMobile() && clickedFeature.data.click_on_mobile))) {
      helpers.openStoreLocatorClick(store_locator_options, clickedFeature.id);
    }
  }

  sidebarClick({ post_id, clickedFeature, store_locator_options, open_popups_in_sidebar }) {
    const helpers = new MapsterHelpers();
    if(clickedFeature && clickedFeature.data.enable_popup && (clickedFeature.data.interaction === 'click' || (helpers.isMobile() && clickedFeature.data.click_on_mobile))) {
      helpers.openSidebarClick(store_locator_options, open_popups_in_sidebar, clickedFeature, post_id);
    }
  }

  externalClickLayer({ clickedFeature }) {
    const helpers = new MapsterHelpers();
    helpers.openExternalLink(clickedFeature)
  }

  externalClickMarker({ clickedMarker }) {
    const helpers = new MapsterHelpers();
    helpers.openExternalLink(clickedMarker)
  }

  popupClick({map, mapLibrary, clickedPopup, clickedFeature, clickedEvent, store_locator_options, open_popups_in_sidebar}) {
    const helpers = new MapsterHelpers();
    if(clickedFeature && clickedFeature.data.enable_popup && (clickedFeature.data.interaction === 'click' || (helpers.isMobile() && clickedFeature.data.click_on_mobile))) {
      return helpers.openPopup(map, mapLibrary, clickedPopup, clickedFeature, clickedEvent.lngLat, store_locator_options, open_popups_in_sidebar);
    }
  }

  layerHover({ map, interactivity, hoveredEvent, locations, lines, polygons}) {
    if(interactivity) {
      var features = map.queryRenderedFeatures(hoveredEvent.point, { layers : [ 'symbol', 'circle', 'line', 'fill' ] });
      if(features[0]) {
        if(features[0].layer.id !== 'fill' || (features[0].layer.id === 'fill' && features[0].layer.paint['fill-opacity'] !== 0)) {
          const thisPost = locations.concat(lines.concat(polygons)).find(feature => feature.id === features[0].properties.post_id);
          return thisPost;
        }
      }
      return false;
    }
    return false;
  }

  layerHoverEffect({ map, interactivity, hoveredFeature }) {
    /*  <fs_premium_only> */
    if(window.params.activated == '1') {
      if(interactivity && hoveredFeature) {
        let currentLayer = hoveredFeature.data['line'] ? 'line' : hoveredFeature.data['symbol'] ? 'symbol' : hoveredFeature.data['circle'] ? 'circle' : hoveredFeature.data['polygon'] ? 'fill' : [];
        let data = currentLayer === 'line' || currentLayer === 'fill' ? hoveredFeature.data : currentLayer === 'circle' ? hoveredFeature.data['circle'] : hoveredFeature.data['symbol'];
        if(data.hover_effects.hover_enabled) {
          map.setFeatureState(
            { source: currentLayer, id: hoveredFeature.id },
            { hover: true }
          );
        }
      }
    }
    /*  </fs_premium_only> */
  }

  popupHover({map, mapLibrary, hoveredPopup, hoveredFeature, hoveredEvent, store_locator_options, interactivity}) {
    const helpers = new MapsterHelpers();
    if(hoveredFeature && hoveredFeature.data.enable_popup && hoveredFeature.data.interaction === 'hover' && (!helpers.isMobile() || (helpers.isMobile() && hoveredFeature.data.click_on_mobile))) {
      return helpers.openPopup(map, mapLibrary, hoveredPopup, hoveredFeature, hoveredEvent.lngLat, store_locator_options, interactivity);
    }
  }

  markerClick({ interactivity, clickedMarker }) {
    if(interactivity) {
      return clickedMarker.mapsterProperties;
    }
    return false;
  }

  markerHover({ interactivity, hoveredMarker }) {
    if(interactivity) {
      return hoveredMarker.mapsterProperties;
    }
    return false;
  }

  markerHoverEffect({ map, mapLibrary, interactivity, hoveredMarker }) {
    /*  <fs_premium_only> */
      // console.log('who')
    if(window.params.activated == '1') {
      if(interactivity && hoveredMarker) {
        let data = hoveredMarker.mapsterProperties.data;
        if(data.marker.hover_effects.hover_enabled) {
          const marker = new mapLibrary.Marker({
            color : data.marker.hover_effects.hover_color,
            scale : parseFloat(data.marker.hover_effects.hover_scale)/100,
            rotation : parseFloat(data.marker.hover_effects.hover_rotation),
            anchor : data.marker.anchor
          })
          if(marker._element.className.indexOf('mapster-remove-hover') === -1) {
            marker._element.className += " mapster-remove-hover"
          }
          if(hoveredMarker._element.className.indexOf('mapster-hide-original') === -1) {
            hoveredMarker._element.className += " mapster-hide-original"
          }
          marker.setLngLat([hoveredMarker._lngLat.lng, hoveredMarker._lngLat.lat]).addTo(map);
          return marker;
        }
      }
      return false;
    }
    /*  </fs_premium_only> */
  }

  openMarkerClickPopup({ mapLibrary, clickedMarker, clickedFeature, store_locator_options, open_popups_in_sidebar }) {
    const helpers = new MapsterHelpers();
    if(!store_locator_options.enable && !open_popups_in_sidebar) {
      if(clickedFeature && clickedFeature.data.enable_popup && (clickedFeature.data.interaction === 'click' || (helpers.isMobile() && clickedFeature.data.click_on_mobile))) {
        if(clickedFeature.data.popup_style) {
          clickedMarker.setPopup(new mapLibrary.Popup(helpers.returnPopupOptions(clickedFeature.data)).setHTML(helpers.getPopupHTML(clickedFeature.id, clickedFeature.data)))
        }
      }
    }
  }

  openMarkerHoverPopup({ mapLibrary, hoveredMarker, hoveredFeature }) {
    const helpers = new MapsterHelpers();
    if(hoveredFeature && hoveredFeature.data.enable_popup && hoveredFeature.data.interaction === 'hover') {
      if(hoveredFeature.data.popup_style) {
        if(!hoveredMarker.getPopup()) {
          hoveredMarker.setPopup(new mapLibrary.Popup(helpers.returnPopupOptions(hoveredFeature.data)).setHTML(helpers.getPopupHTML(hoveredFeature.id, hoveredFeature.data))).togglePopup()
        }
      }
    }
  }

  markerHoverEffectOff({ tempHoverMarker, hoveredMarker }) {
    /*  <fs_premium_only> */
    if(window.params.activated == '1') {
      if(tempHoverMarker) {
        if(hoveredMarker._element.className.indexOf('mapster-hide-original') > -1) {
          hoveredMarker._element.className = hoveredMarker._element.className.replace(" mapster-hide-original", "");
        }
        tempHoverMarker.remove();
      }
    }
    /*  </fs_premium_only> */
  }

  removeMarkerHoverPopup({ hoveredMarker, hoveredFeature }) {
    const helpers = new MapsterHelpers();
    if(hoveredFeature && hoveredFeature.data.enable_popup && hoveredFeature.data.interaction === 'hover') {
      if(hoveredMarker && !hoveredFeature.data.keep_popup_open_on_hover) {
        hoveredMarker.setPopup(null)
      } else if(hoveredMarker && hoveredFeature.data.keep_popup_open_on_hover) {

        jQuery(document).on('mousemove.mapster', function(e) {
          let parentHover = jQuery(`.mapster-feature-popup-${hoveredFeature.id}`).closest('.mapboxgl-popup');
          if(helpers.mouseIsNear(parentHover, 2, e)) {
            parentHover.one('mouseleave', function() {
              hoveredMarker.setPopup(null)
              jQuery(document).off('mousemove.mapster');
            })
          } else {
            hoveredMarker.setPopup(null)
            jQuery(document).off('mousemove.mapster');
          }
        })
      }
    }
  }

  layerHoverEffectOff({ map, interactivity, hoveredFeature }) {
    /*  <fs_premium_only> */
    if(window.params.activated == '1') {
      if(interactivity && hoveredFeature) {
        let currentLayer = hoveredFeature.data['line'] ? 'line' : hoveredFeature.data['symbol'] ? 'symbol' : hoveredFeature.data['circle'] ? 'circle' : hoveredFeature.data['polygon'] ? 'fill' : [];
        let data = currentLayer === 'line' || currentLayer === 'fill' ? hoveredFeature.data : currentLayer === 'circle' ? hoveredFeature.data['circle'] : hoveredFeature.data['symbol'];
        if(data.hover_effects.hover_enabled) {
          map.setFeatureState(
              { source: currentLayer, id: hoveredFeature.id },
              { hover: false }
            );
        }
      }
    }
    /*  </fs_premium_only> */
  }

  removePopupHover({ hoveredFeature, hoveredPopup }) {
    if(hoveredPopup && !hoveredFeature.data.keep_popup_open_on_hover) {
      hoveredPopup.remove();
    } else if(hoveredPopup && hoveredFeature.data.keep_popup_open_on_hover) {
      jQuery(document).one('mousemove', function(e) {
        let parentHover = jQuery(`.mapster-feature-popup-${hoveredFeature.id}`).closest('.mapboxgl-popup:hover');
        if(parentHover.length) {
          parentHover.one('mouseleave', function() {
            hoveredPopup.remove();
          })
        } else {
          hoveredPopup.remove();
        }
      })
    }
  }

  setInteractivity({ map, zoom_on_scroll, interactivity }) {
		if(!zoom_on_scroll) {
			map.scrollZoom.disable();
		}
		if(!interactivity) {
			map.scrollZoom.disable();
			map.boxZoom.disable();
			map.dragRotate.disable();
			map.dragPan.disable();
			map.keyboard.disable();
			map.doubleClickZoom.disable();
			map.touchZoomRotate.disable();
		}
  }

  setFeaturesToMap({ map, map_provider, locations, lines, polygons }) {
    const helpers = new MapsterHelpers();
    // Mapbox features
    const featuresByLayerType = [ ['line', 'line'], ['polygon', 'fill'], ['polygon', 'fill-extrusion'], ['location', 'circle'], ['location', 'symbol'] ];
    featuresByLayerType.forEach(set => {
      var geoJSON = helpers.createLayerGeoJSON(set[0], set[1], locations, lines, polygons);

			if(map.getSource(set[1])) {
				map.getSource(set[1]).setData(geoJSON);
			} else {
				map.addSource(set[1], {
					type : "geojson",
					data : geoJSON,
				})
				var styles = helpers.getLayerExpressions(set[0], set[1], map_provider);
				map.addLayer({
					id : set[1],
					source : set[1],
					type : set[1],
					paint : styles.paint,
					layout : styles.layout
				})
        helpers.addIcons(map, set[1], geoJSON);
      }

    })
  }

  setMarkersToMap({ map, markers, mapLibrary, locations }) {
    const helpers = new MapsterHelpers();
    let oldMarkers = [];
    markers.forEach(marker => {
      if(!locations.find(location => location.id === marker.id)) {
        marker.remove();
      } else {
        oldMarkers.push(marker);
      }
    })
    let newMarkers = [];
    newMarkers = newMarkers.concat(oldMarkers);
    const allMarkers = locations.filter(resp => resp.data.location_style === 'marker')
    allMarkers.sort((a, b) => a.data.location.coordinates[1] > b.data.location.coordinates[1] ? -1 : 1);
		allMarkers.forEach(resp => {
			const existingPopup = oldMarkers.find(marker => marker.mapsterProperties.id === resp.id);
			if(!existingPopup) {
				var options = helpers.getMarkerStyles(resp)
				var lngLat = helpers.makeFeatureJSON(resp.data).features[0].geometry.coordinates;
				var newMarker = new mapLibrary.Marker(options).setLngLat(lngLat);
				newMarker.mapsterProperties = resp;
				newMarker.addTo(map)
				newMarkers.push(newMarker);
      }
    });
    return newMarkers;
  }

  setMapSize({ post_id, layout }) {
    var jQueryID = '#mapster-wp-maps-'+post_id;
		if(!layout.full_page) {
			jQuery(jQueryID).height(layout.height + layout.height_units);
			jQuery(jQueryID).width(layout.width + layout.width_units);
		}
    if(layout.full_page) {
			jQuery(jQueryID).height(window.innerHeight + layout.height_units);
			jQuery(jQueryID).width('100%');
    }
    if(layout.full_page && layout.ignore_container) {
      jQuery(`<div id="margin-compensator" style="padding-bottom: ${window.innerHeight}px"></div>`).insertAfter(jQueryID);
      jQuery(jQueryID).css('marginLeft', (jQuery(jQueryID).offset().left * -1) + 'px');
      jQuery(jQueryID).css('position', 'absolute');
    }
  }


  setDefaultAccessToken() {
    if(jQuery('.acf-field[data-name="access_token"]').find(':input').val() === '') {
      jQuery('.acf-field[data-name="access_token"]').find(':input').val(window.params.mapbox_access_token)
    }
  }

  setMapType({ map_type }) {
		if(map_type.map_provider === 'mapbox') {
			if(map_type.access_token !== '') {
				mapboxgl.accessToken = map_type.access_token
        return mapboxgl;
			} else {
				window.alert(window.params.strings["Mapbox Token Warning"]);
			}
		} else if(map_type.map_provider === 'maplibre') {
			if(map_type.access_token !== '') {
				maplibregl.accessToken = map_type.access_token
			}
      return maplibregl;
		}
  }

  setMap({ post_id, mapLibrary, map, locations, lines, polygons }) {
    var domID = 'mapster-wp-maps-'+post_id;
    const helpers = new MapsterHelpers();
    const options = {
			renderWorldCopies: map.layout.duplicate_horizontally,
	    style: helpers.getStyle(map.map_type),
			container: domID,
			fitBoundsOptions: {
				padding : 20,
        maxZoom : 18
			},
      projection: {
        name: map.map_type.projection ? map.map_type.projection : 'mercator',
        center: [0, 30],
        parallels: [30, 30]
      },
      bounds : map.view.initial_load === 'fit-features' ? helpers.getMapBounds(locations, lines, polygons) : null,
			center: map.view.initial_load === 'manual' ? [parseFloat(map.view.manual_longitude), parseFloat(map.view.manual_latitude)] : [0, 0],
			zoom: map.view.initial_load === 'manual' ? parseFloat(map.view.manual_zoom) : 2,
      pitch : map.view.manual_pitch ? parseFloat(map.view.manual_pitch) : 0,
      rotate : map.view.manual_rotation ? parseFloat(map.view.manual_rotation) : 0,
		}
		const renderMap = new mapLibrary.Map(options);
    return renderMap;
  }

  setLoader({ post_id }) {
    const constants = new MapsterConstants();
    var jQueryID = '#mapster-wp-maps-'+post_id;
    jQuery(jQueryID).append(constants.loaderHTML())
  }

  setLoaderDone({ post_id }) {
    var jQueryID = '#mapster-wp-maps-'+post_id;
    jQuery(jQueryID + ` .mapster-map-loader`).fadeOut()
  }

  setMapResize({ map }) {
    map.resize();
  }

  setZoomControl({ map, mapLibrary, controls, zoom_control }) {
    const helpers = new MapsterHelpers();
    return helpers.addMapControl(map, controls.zoomControl, zoom_control.enable, zoom_control.position, mapLibrary.NavigationControl);
  }

  set3DControl(params) {
    const { map, mapLibrary, controls } = params;
    const helpers = new MapsterHelpers();
    return helpers.addMapControl(map, controls['3dControl'], params['3d_control'].enable, params['3d_control'].position, PitchToggle);
  }

  setScaleControl({ map, mapLibrary, controls, scale_control }) {
    const helpers = new MapsterHelpers();
    return helpers.addMapControl(map, controls.scaleControl, scale_control.enable, scale_control.position, mapLibrary.ScaleControl);
  }

  setGeolocationControl({ map, mapLibrary, controls, geolocation_control }) {
    const helpers = new MapsterHelpers();
    return helpers.addMapControl(map, controls.geolocationControl, geolocation_control.enable, geolocation_control.position, mapLibrary.GeolocateControl);
  }

  setFullscreenControl({ map, mapLibrary, controls, fullscreen_control }) {
    const helpers = new MapsterHelpers();
    return helpers.addMapControl(map, controls.fullscreenControl, fullscreen_control.enable, fullscreen_control.position, mapLibrary.FullscreenControl);
  }

  setGeocoderControl({ map, mapLibrary, controls, geocoder_control }) {
    const helpers = new MapsterHelpers();
    if(typeof MapboxGeocoder !== 'undefined') {
      var options = { accessToken: mapLibrary.accessToken, mapboxgl : mapLibrary, placeholder : geocoder_control.placeholder }
      return helpers.addMapControl(map, controls.geocoderControl, geocoder_control.enable, geocoder_control.position, MapboxGeocoder, options);
    }
  }

  setDirectionsControl({ map, mapLibrary, controls, directions_control }) {
    if(typeof MapboxDirections !== 'undefined') {
      const helpers = new MapsterHelpers();
      var options = { accessToken: mapLibrary.accessToken, mapboxgl : mapLibrary,
        unit : directions_control.unit,
        profile : directions_control.profile,
        placeholderOrigin : directions_control.placeholderOrigin
      }
      return helpers.addMapControl(map, controls.directionsControl, directions_control.enable, directions_control.position, MapboxDirections, options);

    }
  }

  setCustomSearchFilterControl({ map, mapLibrary, controls, custom_search_filter, locations, lines, polygons }) {
    const helpers = new MapsterHelpers();
    if(typeof MapboxGeocoder !== 'undefined') {
      var geocoderOptions = {
        mapboxgl : mapLibrary,
        placeholder : custom_search_filter.placeholder
      }
      if(custom_search_filter.include_geocoder) {
        geocoderOptions.accessToken = mapLibrary.accessToken
      } else {
        geocoderOptions.localGeocoderOnly = true
      }
      if(custom_search_filter.countries !== '') {
        geocoderOptions.countries = custom_search_filter.countries;
      }
      geocoderOptions.localGeocoder = (query) => helpers.searchLocalFeatures(query, locations, lines, polygons);
      return helpers.addMapControl(map, controls.customSearchControl, custom_search_filter.enable, custom_search_filter.position, MapboxGeocoder, geocoderOptions);
    }
  }

  setFilterDropdownControl({ map, mapLibrary, controls, filter_dropdown, locations, lines, polygons, markers }) {
    const helpers = new MapsterHelpers();
    if(typeof MapboxGeocoder !== 'undefined') {
      var geocoderOptions = {
        mapboxgl : mapLibrary,
        localGeocoderOnly : true,
        marker : false,
        placeholder : filter_dropdown.placeholder,
        minLength : 0,
        limit : 1000
      }
      geocoderOptions.localGeocoder = (query) => helpers.searchLocalFeatures(query, locations, lines, polygons);
      const geocoder = helpers.addMapControl(map, controls.filterDropdownControl, filter_dropdown.enable, filter_dropdown.position, MapboxGeocoder, geocoderOptions);
      if(geocoder) {
        if(filter_dropdown.enable) {
          helpers.modifyDropdown(geocoder);
        }
        geocoder.on('result', (e) => {
          const thisMarker = markers.find(marker => marker.mapsterProperties.id === e.result.id)
          if(thisMarker && thisMarker.mapsterProperties.data.enable_popup) {
            thisMarker.setPopup(new mapLibrary.Popup(helpers.returnPopupOptions(thisMarker.mapsterProperties.data)).setHTML(helpers.getPopupHTML(thisMarker.mapsterProperties.id, thisMarker.mapsterProperties.data))).togglePopup();
          }
        })
      }
      return geocoder
    }
  }

  setCategoryFilterControl({ map, mapLibrary, controls, category_filter, markers, locations, lines, polygons, map_provider, label_icon_clustering, circle_clustering, marker_clustering }) {
    const helpers = new MapsterHelpers();
    const options = {
      functionality : category_filter.functionality,
      independent_children : category_filter.independent_children,
      initial_visibility : category_filter.initial_visibility,
      category_display : category_filter.category_display,
      checkbox_display : category_filter.checkbox_display,
      pre_selected_categories : category_filter.pre_selected_categories,
      additional_filters : category_filter.additional_filters
    }
    if(controls.categoryFilterControl) {
      map.removeControl(controls.categoryFilterControl);
    }
    if(category_filter.enable) {
      const control = new CategoryControl(options, markers, locations, lines, polygons, map_provider, circle_clustering, label_icon_clustering, marker_clustering);
      map.addControl(control, category_filter.position);
      return control;
    } else {
      return false;
    }
  }

  setListControl({ map, mapLibrary, controls, list, locations, lines, polygons, markers }) {
    const helpers = new MapsterHelpers();
    if(controls.listControl) {
      map.removeControl(controls.listControl);
    }
    if(list.enable) {
      const control = new ListControl(list, locations, lines, polygons, markers, mapLibrary);
      map.addControl(control, list.position);
      return control;
    } else {
      return false;
    }
  }

  setDownloadControl({ map, mapLibrary, controls, download_control, locations, lines, polygons }) {
    /*  <fs_premium_only> */
    const helpers = new MapsterHelpers();
    const options = {
      interact_with_filters : download_control.interact_with_filters,
      notify_on_download : download_control.notify_on_download
    }
    if(controls.downloadControl) {
      map.removeControl(controls.downloadControl);
    }
    if(download_control.enable) {
      const control = new DownloadControl(options, locations, lines, polygons);
      map.addControl(control, download_control.position);
      return control;
    } else {
      return false;
    }
    /*  </fs_premium_only> */
  }

  setJqueryEvents() {
    /*  <fs_premium_only> */
    if(window.params.activated == '1') {
      jQuery(document).on('click', '.mapster-modal-overlay', function() {
        jQuery('.mapster-modal-overlay').remove();
        jQuery('.mapster-modal').remove();
      });

      jQuery(document).on('click', '.mapster-modal-close', function() {
        jQuery('.mapster-modal-overlay').remove();
        jQuery('.mapster-modal').remove();
      });

      jQuery(document).on('click', '.mapster-button-modal-open', function() {
        jQuery(document.body).prepend(`
          <div id='mapster-modal-overlay' class='mapster-modal-overlay'></div>
    			<div id='mapster-modal' class='mapster-modal'>
    				<div id='mapster-modal-close' class='mapster-modal-close'>
    					<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14' fill='none'>
    						<path fill-rule='evenodd' clip-rule='evenodd' d='M13.7071 1.70711C14.0976 1.31658 14.0976 0.683417 13.7071 0.292893C13.3166 -0.0976311 12.6834 -0.0976311 12.2929 0.292893L7 5.58579L1.70711 0.292893C1.31658 -0.0976311 0.683417 -0.0976311 0.292893 0.292893C-0.0976311 0.683417 -0.0976311 1.31658 0.292893 1.70711L5.58579 7L0.292893 12.2929C-0.0976311 12.6834 -0.0976311 13.3166 0.292893 13.7071C0.683417 14.0976 1.31658 14.0976 1.70711 13.7071L7 8.41421L12.2929 13.7071C12.6834 14.0976 13.3166 14.0976 13.7071 13.7071C14.0976 13.3166 14.0976 12.6834 13.7071 12.2929L8.41421 7L13.7071 1.70711Z' fill='black' />
    					</svg>
    				</div>
    				<div class='mapster-modal-title'>
    					<h1>Details</h1>
    				</div>
    				<div class='mapster-modal-content'>
    					<div class='mapster-details'>
              ${jQuery(this).parent().find('.mapster-modal-content-in-popup').html()}
    					</div>
    				</div>
    			</div>
        `);
      });
    }
    /*  </fs_premium_only> */
  }

}
