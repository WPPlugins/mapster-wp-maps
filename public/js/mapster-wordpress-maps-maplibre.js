(function( $ ) {
	'use strict';

	const rest_api = window.params.rest_url;
	const access_token = window.params.mapbox_access_token;

	if(access_token !== '') {
		maplibregl.accessToken = access_token;
	}

	$(".mapster-wordpress-maps").each(function() {
		const map_id = $(this).attr('id').split('mapster-wordpress-maps-')[1];
		const map_type = $(this).attr('data-type');

		if(map_type === 'maplibre') {

			fetch(rest_api + 'mapster-wp-maps/map?map_id=' + map_id).then(resp => resp.json()).then(response => {

				const thisMap = response.map;
				const features = thisMap.post_meta.features;
				const settings = thisMap.post_meta.settings;
				const controls = thisMap.post_meta.controls;
				const popups = thisMap.post_meta.popups.allPopups;

				const points = features.points;
				const lines = features.lines;
				const polygons = features.polygons;

				$(this).height(settings.height + settings.heightUnits);
				$(this).width(settings.width + settings.widthUnits);

				const map = new maplibregl.Map({
					container: $(this).attr('id'),
					style: JSON.parse(decodeURIComponent(settings.style)),
					center: [settings.long, settings.lat],
					zoom: settings.zoom,
					pitch: settings.pitch,
					bearing: settings.bearing
				});

	      const clickPopup = new maplibregl.Popup({ closeOnClick: false });
	      const mousemovePopup = new maplibregl.Popup({ closeOnClick: false });

				// STARTUP SETTINGS
				if(!settings.movement) {
					map.scrollZoom.disable();
					map.boxZoom.disable();
					map.dragRotate.disable();
					map.dragPan.disable();
					map.keyboard.disable();
					map.doubleClickZoom.disable();
					map.touchZoomRotate.disable();
				}

				if(!settings.scrollZoom) {
					map.scrollZoom.disable();
				}

				if(settings.storeLocator) {
					var mapID = $(this).attr('id');
					var storeLocatorHTML = createStoreGeneratorHTML(
						mapID,
						settings.storeLocatorCSS,
						access_token !== '' ? 'mapbox' : 'leaflet',
						settings.height + settings.heightUnits
					);
					$('#' + mapID).parent().prepend(storeLocatorHTML)

					if(access_token !== '') {
		        const locatorGeocoder = new MapboxGeocoder({ accessToken: maplibregl.accessToken, maplibregl : maplibregl });
		        locatorGeocoder.addTo(`#${mapID}-mapster-store-locator #geocoder-container`);
		        locatorGeocoder.on('result', (e) => {
		          if(e.result.bbox) {
		            map.fitBounds(e.result.bbox, { padding : 20})
		          } else {
		            const bbox = turf.bbox(e.result);
		            map.fitBounds([[bbox[0], bbox[1]], [bbox[2], bbox[3]]], { padding : 20})
		          }
		        })
					} else {
						const provider = new GeoSearch.OpenStreetMapProvider();
						// Getting geocoder to work
						$(document).on('keyup', `#${mapID}-store-locator-geocoder`, async function() {
							var searchValue = $(this).val();
							if(searchValue.length > 3) {
								const results = await provider.search({ query: searchValue });
								var htmlToAppend = createStoreGeneratorGeocoderResultsHTML(results)
								$(`#${mapID}-mapster-store-locator #geocoder-results`).empty().append(htmlToAppend)
							} else {
								$(`#${mapID}-mapster-store-locator #geocoder-results`).empty();
							}
						})

						// Selecting geocoder results
						$(document).on('click', `#${mapID}-mapster-store-locator #geocoder-results li`, function() {
							var theseBounds = $(this).data('bounds');
							map.fitBounds(theseBounds.map(bound => bound.slice().reverse()), { padding: 20 });
							$(`#${mapID}-mapster-store-locator #geocoder-results`).empty();
						});
					}

					// Do on load and set map event
					var center = map.getCenter();
					var htmlToAppend = createStoreGeneratorResultsHTML(points, [center.lng, center.lat]);
					$(`#${mapID}-mapster-store-locator #store-list`).empty().append(htmlToAppend)

					map.on('moveend', () => {
						var center = map.getCenter();
						var htmlToAppend = createStoreGeneratorResultsHTML(points, [center.lng, center.lat]);
						$(`#${mapID}-mapster-store-locator #store-list`).empty().append(htmlToAppend)
					})

					$(document).on('click', `#${mapID}-mapster-store-locator #store-list button`, function() {
						var thisCenter = $(this).data('center');
						map.setCenter(thisCenter);
						map.setZoom(13);
					})
				}

				// CONTROLS
		    if(controls.zoomControl) {
		      const navigationControl = new maplibregl.NavigationControl();
		      map.addControl(navigationControl, controls.zoomControlPosition);
		    }
		    if(controls.geocoderControl) {
		      const geocoder = new MapboxGeocoder({ accessToken: maplibregl.accessToken, maplibregl : maplibregl });
		      map.addControl(geocoder, controls.geocoderControlPosition);
		    }
		    if(controls.directionsControl) {
		      const directions = new MapboxDirections({ accessToken: maplibregl.accessToken, maplibregl : maplibregl,
		        unit : controls.directionsUnits,
		        profile : controls.directionsProfile,
		        controls : {
		          instructions : controls.directionsInstructions
		        },
		        placeholderOrigin : controls.directionsOriginPlaceholder
		      });
		      map.addControl(directions, controls.directionsControlPosition);
		    }
		    if(controls.scaleControl) {
		      const scaleControl = new maplibregl.ScaleControl();
		      map.addControl(scaleControl, controls.scaleControlPosition);
		    }
		    if(controls.geolocationControl) {
		      const geolocationControl = new maplibregl.GeolocateControl();
		      map.addControl(geolocationControl, controls.geolocationControlPosition);
		    }
		    if(controls.fullscreenControl) {
		      const fullscreenControl = new maplibregl.FullscreenControl();
		      map.addControl(fullscreenControl, controls.fullscreenControlPosition);
		    }

				map.on('load', () => {

					// SET MAP START IF BOUNDS
					const allFeatures = points.concat(lines.concat(polygons));
					if(settings.start_method === 'bounds') {
						if(allFeatures.length > 0) {
							var allFeaturesGeoJSON = { type : "FeatureCollection", features : allFeatures }
							console.log('bounds', allFeaturesGeoJSON)
							var bbox = turf.bbox(allFeaturesGeoJSON);
							map.fitBounds(bbox, { duration : 0, padding : 20 });
						}
					}

					// ADD FEATURES

					// Circles
		      var circleGeoJSON = { type : "FeatureCollection", features : points.filter(feature => feature.properties.point_type === 'circle') }
	        map.addSource('mapster-points-circle', {
	          type : 'geojson',
	          data : circleGeoJSON
	        })
	        map.addLayer({
	          id : 'mapster-points-circle',
	          source : 'mapster-points-circle',
	          type : 'circle',
	          paint : {
	            'circle-color' : ['case', ['has', 'point_color'], ['get', 'point_color'], '#000'],
	            'circle-radius' : ['case', ['has', 'point_radius'], ["to-number", ['get', 'point_radius']], 5],
	            'circle-stroke-width' : ['case', ['has', 'point_stroke_width'], ["to-number", ['get', 'point_stroke_width']], 0],
	            'circle-stroke-color' : ['case', ['has', 'point_stroke_color'], ['get', 'point_stroke_color'], '#FFF']
	          }
	        })

		      // Markers
		      var markerGeoJSON = { type : "FeatureCollection", features : points.filter(feature => feature.properties.point_type === 'marker') }
		      markerGeoJSON.features.forEach(feature => {
		        var iconURL = feature.properties.point_marker_image;
		        var markerOptions = {
		          color : feature.properties.point_color ? feature.properties.point_color : '#333',
		          scale : feature.properties.point_marker_scale ? parseFloat(feature.properties.point_marker_scale) : 1,
		          rotation : feature.properties.point_rotation ? parseFloat(feature.properties.point_rotation) : 1,
		          anchor : feature.properties.point_anchor ? feature.properties.point_anchor : 'center',
		        }
		        if(iconURL && iconURL !== '') {
		          var imageDoc = document.createElement('img');
		          imageDoc.src = iconURL;
		          document.body.append(imageDoc);
		          imageDoc.onload = () => {
		            var width = imageDoc.offsetWidth;
		            var height = imageDoc.offsetHeight;
		            imageDoc.style.width = (width * markerOptions.scale) + 'px';
		            imageDoc.style.height = (height * markerOptions.scale) + 'px';
		            markerOptions['element'] = imageDoc;
		            const thisMarker = new maplibregl.Marker(markerOptions)
		              .setLngLat(feature.geometry.coordinates)
		              .addTo(map)
		            thisMarker.getElement().addEventListener('click', () => {
		              onMarkerEvent(feature.id, feature.geometry.coordinates, map, clickPopup, 'click');
		            })
		            thisMarker.getElement().addEventListener('mousemove', () => {
		              onMarkerEvent(feature.id, feature.geometry.coordinates, map, mousemovePopup, 'mousemove');
		            })
		          }
		        } else {
		          const thisMarker = new maplibregl.Marker(markerOptions)
		            .setLngLat(feature.geometry.coordinates)
		            .addTo(map)
		          thisMarker.getElement().addEventListener('click', () => {
		            onMarkerEvent(feature.id, feature.geometry.coordinates, map, clickPopup, 'click');
		          })
		          thisMarker.getElement().addEventListener('mousemove', () => {
		            onMarkerEvent(feature.id, feature.geometry.coordinates, map, mousemovePopup, 'mousemove');
		          })
		        }
		      })

		      // Text
					if(typeof JSON.parse(decodeURIComponent(settings.style)) === 'string' && JSON.parse(decodeURIComponent(settings.style)).indexOf('mapbox://') > -1) {
		        var textGeoJSON = { type : "FeatureCollection", features : points.filter(feature => feature.properties.point_type === 'text') }
	          map.addSource('mapster-points-text', {
	            type : 'geojson',
	            data : textGeoJSON
	          })
	          map.addLayer({
	            id : 'mapster-points-text',
	            source : 'mapster-points-text',
	            type : 'symbol',
	            paint : {
	              'text-opacity' : ['case', ['has', 'point_opacity'], ["to-number", ['get', 'point_opacity']], 1],
	              'text-color' : ['case', ['has', 'point_color'], ['get', 'point_color'], '#000'],
	              'text-halo-blur' : ['case', ['has', 'point_halo_blur'], ["to-number", ['get', 'point_halo_blur']], 0.5],
	              'text-halo-width' : ['case', ['has', 'point_halo_width'], ["to-number", ['get', 'point_halo_width']], 1],
	              'text-halo-color' : ['case', ['has', 'point_halo_color'], ['get', 'point_halo_color'], '#FFF']
	            },
	            layout : {
	              'text-field' : ['case', ['has', 'point_text'], ['get', 'point_text'], 'New Text'],
	              'text-size' : ['case', ['has', 'point_text_size'], ["to-number", ['get', 'point_text_size']], 16],
	              'text-rotate' : ['case', ['has', 'point_rotation'], ["to-number", ['get', 'point_rotation']], 0]
	            }
	          })
		      }

					// Lines
		      var lineGeoJSON = { type : "FeatureCollection", features : lines }
	        map.addSource('mapster-lines', {
	          type : 'geojson',
	          data : lineGeoJSON
	        })
	        map.addLayer({
	          id : 'mapster-lines',
	          source : 'mapster-lines',
	          type : 'line',
	          paint : {
	            'line-color' : ['case', ['has', 'line_color'], ['get', 'line_color'], '#000'],
	            'line-width' : ['case', ['has', 'line_width'], ["to-number", ['get', 'line_width']], 2],
	            'line-dasharray' : map_type === 'mapbox' ? ['case', ['has', 'line_dash_array'], ["get", "line_dash_array"], ["literal", [1, 0]]] : [1, 0],
	            'line-opacity' : ['case', ['has', 'line_opacity'],  ["to-number", ['get', 'line_opacity']], 1]
	          }
	        })

					// Polygons
		      var polygonGeoJSON = { type : "FeatureCollection", features : polygons }
	        map.addSource('mapster-polygons', {
	          type : 'geojson',
	          data : polygonGeoJSON
	        })
	        map.addLayer({
	          id : 'mapster-polygons',
	          source : 'mapster-polygons',
	          type : 'fill',
	          paint : {
	            'fill-color' : ['case', ['has', 'polygon_color'], ['get', 'polygon_color'], '#000'],
	            'fill-opacity' : ['case', ['has', 'polygon_opacity'],  ["to-number", ['get', 'polygon_opacity']], 1],
	            'fill-outline-color' : ['case', ['has', 'polygon_outline_color'],  ['get', 'polygon_outline_color'], 'rgba(0,0,0,0)'],
	          }
	        })

					// Popups
			    var loadPopups = popups.filter(popup => popup.open_load);
		      loadPopups.forEach(popup => {
		        const loadPopup = new maplibregl.Popup({ closeOnClick: false });
		        var popupFeature = allFeatures.find(feature => feature.properties.id === popup.feature)
		        if(popupFeature) {
		          loadPopup.setLngLat(turf.centroid(popupFeature).geometry.coordinates).setHTML(popup.content).addTo(map);
		        }
		      })

					// Interaction behaviour
		      map.on('click', (e) => onMapClick(e, map, clickPopup))
		      map.on('mousemove', (e) => onMapMousemove(e, map, mousemovePopup))

					const onMarkerEvent = (markerID, coordinate, map, mapPopup, type) => {
						if(popups.length > 0) {
							var popupToOpen = popups.find(popup => popup.feature === markerID);
							if(popupToOpen && popupToOpen.open_behaviour === type) {
								mapPopup.remove();
								mapPopup.setLngLat(coordinate).setHTML(popupToOpen.content).addTo(map);
							}
						}
					}

				  const onMapClick = (e, map, mapPopup) => {
				    if(popups.length > 0) {
				      var layerList = ['mapster-points-circle', 'mapster-points-text', 'mapster-lines', 'mapster-polygons'];
				      var layersExisting = layerList.filter(layer => map.getLayer(layer));
				      var features = map.queryRenderedFeatures(e.point, { layers : layersExisting } )
				      if(features.length > 0) {
				        popups.forEach(popup => {
				          var popupFeature = features.find(feature => feature.properties.id === popup.feature)
				          if(popupFeature && popup.open_behaviour === 'click') {
				            mapPopup.remove();
				            mapPopup.setLngLat([e.lngLat.lng, e.lngLat.lat]).setHTML(popup.content).addTo(map);
				          }
				        })
				      }
				    }
				  }

				  const onMapMousemove = (e, map, mapPopup) => {
				    if(popups.length > 0) {
				      var layerList = ['mapster-points-circle', 'mapster-points-text', 'mapster-lines', 'mapster-polygons'];
				      var layersExisting = layerList.filter(layer => map.getLayer(layer));
				      var features = map.queryRenderedFeatures(e.point, { layers : layersExisting } )
				      if(features.length > 0) {
				        popups.forEach(popup => {
				          var popupFeature = features.find(feature => feature.properties.id === popup.feature)
				          if(popupFeature && popup.open_behaviour === 'mousemove') {
				            mapPopup.remove();
				            mapPopup.setLngLat([e.lngLat.lng, e.lngLat.lat]).setHTML(popup.content).addTo(map);
				          }
				        })
				      } else {
				        mapPopup.remove();
				      }
				    }
					}

				})

			})
		}

	})

	const createStoreGeneratorHTML = (id, storeLocatorCSS, geocoderType, height) => {
		var geocoderInput = geocoderType === 'leaflet' ? `<input style="width: 100%; padding: 10px;" id="${id}-store-locator-geocoder" />` : '';
		return `
			<div>
				<style>${storeLocatorCSS}</style>
				<div id="${id}-mapster-store-locator" class="store-locator-sidebar" style="height : ${height}">
					<div id="geocoder-container">
						${geocoderInput}
					</div>
					<ul id="geocoder-results"></ul>
					<hr />
					<div id="store-list"></div>
				</div>
			</div>
		`;
	}

	const createStoreGeneratorGeocoderResultsHTML = (geocoderResults) => {
		var html = '';
		geocoderResults.slice(0, 5).forEach(result => {
			var splitName = result.label.split(',');
			html += `<li data-bounds="${JSON.stringify(result.bounds)}">${splitName[0]}, ${splitName[splitName.length - 1]}</li>`
		})
		return html;
	}

	const createStoreGeneratorResultsHTML = (points, center) => {
		var html = '';
		points
			.filter(point => point.properties.point_is_store)
			.filter(point => !point.properties.point_store_radius || (point.properties.point_store_radius === '0' || turf.distance(point, center) <= parseFloat(point.properties.point_store_radius)))
			.sort((a, b) => turf.distance(a, center) > turf.distance(b, center) ? 1 : -1)
			.forEach(store => {
				html += `
					<div class="store-locator-store">
						${store.properties.name} - ${parseFloat(turf.distance(store, center).toFixed(1)).toLocaleString()}km
						<button data-center="${JSON.stringify(store.geometry.coordinates)}">${"\u2192"}</button>
					</div>
			  `;
		})
		return html;
	}

})( jQuery );
