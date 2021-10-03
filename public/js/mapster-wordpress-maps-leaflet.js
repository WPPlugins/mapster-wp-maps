(function( $ ) {
	'use strict';

	const rest_api = window.params.rest_url;

	$(".mapster-wordpress-maps").each(function() {
		const map_id = $(this).attr('id').split('mapster-wordpress-maps-')[1];
		const map_type = $(this).attr('data-type');
		if(map_type === 'leaflet') {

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

				var map = L.map($(this).attr('id'), { zoomControl : false, scrollWheelZoom : settings.scrollZoom }).setView([settings.lat, settings.long], settings.zoom);
	      const decodedTileLayer = JSON.parse(decodeURIComponent(settings.tileLayer));
	      const newTileLayer = L.tileLayer(decodedTileLayer.tiles, {
	        attribution: decodedTileLayer.attribution
	      })
	      newTileLayer.addTo(map);

	      const clickPopup = L.popup();
	      const mousemovePopup = L.popup();

				// STARTUP SETTINGS
				if(!settings.movement) {
					map.dragging.disable();
					map.touchZoom.disable();
					map.doubleClickZoom.disable();
					map.scrollWheelZoom.disable();
					map.boxZoom.disable();
					map.keyboard.disable();
					if (map.tap) map.tap.disable();
				}

				if(settings.storeLocator) {
					var mapID = $(this).attr('id');
					var storeLocatorHTML = createStoreGeneratorHTML(mapID, settings.storeLocatorCSS, 'leaflet', settings.height + settings.heightUnits);
					$('#' + mapID).parent().prepend(storeLocatorHTML)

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
						map.fitBounds(theseBounds, { padding: [20, 20] });
						$(`#${mapID}-mapster-store-locator #geocoder-results`).empty();
					});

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
						map.setCenter(thisCenter.slice().reverse());
						map.setZoom(13);
					})
				}
				// CONTROLS

		    if(controls.zoomControl) {
		      const zoomControl = L.control.zoom({ position : controls.zoomControlPosition.replace('-','') });
		      zoomControl.addTo(map);
		    }
		    if(controls.scaleControl) {
		      const scaleControl = L.control.scale({ position : controls.scaleControlPosition.replace('-','') });
		      scaleControl.addTo(map);
		    }
		    if(controls.geocoderControl) {
					const provider = new GeoSearch.OpenStreetMapProvider();
		      var toBase64 = leafletIconSVG('#000000');
		      var iconURLFromSVG = 'data:image/svg+xml;base64,' + btoa(toBase64)
		      const icon = L.icon({
		        iconUrl : iconURLFromSVG,
		        iconSize: [28, 41],
		        iconAnchor: [28/2, 41],
		      })
		      const geocoderControl = new GeoSearch.SearchControl({
		        provider: provider,
		        marker : { icon: icon },
						autoClose : true,
						keepResult : true,
		        position : controls.geocoderControlPosition.replace('-','')
		      });
		      geocoderControl.addTo(map);
		    }
		    if(controls.geolocationControl) {
		      const geolocationControl = L.control.locate({ iconElementTag : 'i', icon : 'dashicons dashicons-location', position : controls.geolocationControlPosition.replace('-','') });
		      geolocationControl.addTo(map);
		    }
		    if(controls.fullscreenControl) {
		      const fullscreenControl = L.control.fullscreen({ position : controls.fullscreenControlPosition.replace('-','') });
		      fullscreenControl.addTo(map);
		    }

				// SET MAP START IF BOUNDS
				const allFeatures = points.concat(lines.concat(polygons));
				if(settings.start_method === 'bounds') {
					if(allFeatures.length > 0) {
		        var allFeaturesGeoJSON = { type : "FeatureCollection", features : allFeatures }
		        var bbox = turf.bbox(allFeaturesGeoJSON);
		        map.fitBounds([
		          [bbox[1], bbox[0]],
		          [bbox[3], bbox[2]]
		        ], { padding : [20, 20] });
					}
				}

				// ADD FEATURES

				// Circles
	      var newPointLayer = L.featureGroup().addTo(map);
	      newPointLayer.on('click', (e) => onMapClick(e, map, clickPopup))
	      newPointLayer.on('mousemove', (e) => onMapMousemove(e, map, mousemovePopup))
	      var circles = points.filter(feature => feature.properties.point_type === 'circle')
	      circles.forEach(circle => {
	        var coords = circle.geometry.coordinates.slice().reverse()
	        var newCircle = L.circleMarker(coords, {
	          id : circle.properties.id,
	          radius : circle.properties.point_radius ? circle.properties.point_radius : 5,
	          fillColor : circle.properties.point_color ? circle.properties.point_color : '#000',
	          fillOpacity : circle.properties.point_opacity ? circle.properties.point_opacity : 1,
	          opacity : circle.properties.point_stroke_opacity ? circle.properties.point_stroke_opacity : 1,
	          stroke : circle.properties.point_stroke_width==='0' ? false : true,
	          color : circle.properties.point_stroke_color ? circle.properties.point_stroke_color : '#000',
	          weight : circle.properties.point_stroke_width ? circle.properties.point_stroke_width : 3,
	        })
	        newPointLayer.addLayer(newCircle);
	      })

	      // Markers
	      var markers = points.filter(feature => feature.properties.point_type === 'marker')
	      markers.forEach(marker => {
	        var coords = marker.geometry.coordinates.slice().reverse()
	        var toBase64 = leafletIconSVG(marker.properties.point_color);
	        var iconURLFromSVG = 'data:image/svg+xml;base64,' + btoa(toBase64)
	        var scale = marker.properties.point_marker_scale ? marker.properties.point_marker_scale : 1;
	        const icon = L.icon({
	          iconUrl : iconURLFromSVG,
	          iconSize: [28 * scale, 41 * scale],
	          iconAnchor: [(28 * scale)/2, 41 * scale],
	        })
	        var newMarker = L.marker(coords, { id: marker.id, icon: icon });
	        newPointLayer.addLayer(newMarker);
	      })

	      // Text
	      var texts = points.filter(feature => feature.properties.point_type === 'text')
	      texts.forEach(text => {
	        var fakeElement = document.createElement('span');
	        fakeElement.innerHTML = text.properties.point_text ? text.properties.point_text : 'New Text';
	        fakeElement.style.fontSize = `${text.properties.point_text_size}px`;
	        document.body.append(fakeElement)
	        var width = fakeElement.offsetWidth;
	        var height = fakeElement.offsetHeight;
	        fakeElement.remove()
	        var coords = text.geometry.coordinates.slice().reverse()
	        var toBase64 = customTextSVG(
	          text.properties.point_text,
	          width, height,
	          text.properties.point_text_size,
	          text.properties.point_color,
	          text.properties.point_opacity,
	          text.properties.point_halo_color,
	          text.properties.point_halo_width,
	          text.properties.point_halo_blur,
	        );
	        var iconURLFromSVG = 'data:image/svg+xml;base64,' + btoa(toBase64)
	        var scale = text.properties.point_marker_scale ? text.properties.point_marker_scale : 1;
	        const icon = L.icon({
	          iconUrl : iconURLFromSVG,
	          iconSize: [width * scale, (height+10) * scale],
	          iconAnchor: [(width * scale)/2, ((height+10) * scale)/2],
	        })
	        var newText = L.marker(coords, { id: text.id, icon: icon });
	        newPointLayer.addLayer(newText);
	      })

				// Lines
	      var newLineLayer = L.featureGroup().addTo(map);
	      newLineLayer.on('click', (e) => onMapClick(e, map, clickPopup))
	      newLineLayer.on('mousemove', (e) => onMapMousemove(e, map, mousemovePopup))
	      lines.forEach(line => {
	        var coords = line.geometry.coordinates.map(coord => coord.slice().reverse())
	        var polyline = L.polyline(coords, {
	          id : line.properties.id,
	          color : line.properties.line_color ? line.properties.line_color : '#000',
	          opacity : line.properties.line_opacity ? line.properties.line_opacity : 1,
	          weight : line.properties.line_width ? line.properties.line_width : 3,
	          dashArray : line.properties.line_dash_array ? line.properties.line_dash_array.join(',') : "1, 0",
	        })
	        newLineLayer.addLayer(polyline);
	      })

				// Polygons
	      var newPolygonLayer = L.featureGroup().addTo(map);
	      newPolygonLayer.on('click', (e) => onMapClick(e, map, clickPopup))
	      newPolygonLayer.on('mousemove', (e) => onMapMousemove(e, map, mousemovePopup))
	      polygons.forEach(polygon => {
	        var coords = polygon.geometry.coordinates[0].map(coord => coord.slice().reverse())
	        var newPolygon = L.polygon(coords, {
	          id : polygon.properties.id,
	          fillColor : polygon.properties.polygon_color ? polygon.properties.polygon_color : '#000',
	          fillOpacity : polygon.properties.polygon_opacity ? polygon.properties.polygon_opacity : 1,
	          stroke : polygon.properties.polygon_outline_color==='rgba(0,0,0,0)' ? false : true,
	          weight : polygon.properties.polygon_stroke_opacity ? polygon.properties.polygon_stroke_opacity : 1,
	          color : polygon.properties.polygon_outline_color ? polygon.properties.polygon_outline_color : '#000'
	        })
	        newPolygonLayer.addLayer(newPolygon);
				});

				// Popups
		    var loadPopups = popups.filter(popup => popup.open_load);
	      loadPopups.forEach(popup => {
	        const loadPopup = L.popup();
	        var popupFeature = allFeatures.find(feature => feature.properties.id === popup.feature)
	        if(popupFeature) {
	          loadPopup.setLatLng(turf.centroid(popupFeature).geometry.coordinates.slice().reverse()).setContent(popup.content).addTo(map);
	        }
	      })

				// Interaction behaviour
			  const onMapClick = (e, map, mapPopup) => {
		      popups.forEach(popup => {
		        if(e.layer.options.id === popup.feature && popup.open_behaviour === 'click') {
		          mapPopup.remove();
		          mapPopup.setLatLng([e.latlng.lat, e.latlng.lng]).setContent(popup.content).addTo(map);
		        }
		      })
			  }

			  const onMapMousemove = (e, map, mapPopup) => {
		      popups.forEach(popup => {
		        if(e.layer.options.id === popup.feature && popup.open_behaviour === 'mousemove') {
		          mapPopup.remove();
		          mapPopup.setLatLng([e.latlng.lat, e.latlng.lng]).setContent(popup.content).addTo(map);
		        }
		      })
			  }

			})

		}

		const leafletIconSVG = (color) => {
		  return `
		    <svg width="28" height="41" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
		     <defs>
		      <linearGradient id="b">
		       <stop stop-color="${color}" offset="0"/>
		       <stop stop-color="${color}" offset="1"/>
		      </linearGradient>
		      <linearGradient id="a">
		       <stop stop-color="${color}" offset="0"/>
		       <stop stop-color="${color}" offset="1"/>
		      </linearGradient>
		      <linearGradient y2="-0.004651" x2="0.498125" y1="0.971494" x1="0.498125" id="c" xlink:href="#a"/>
		      <linearGradient y2="-0.004651" x2="0.415917" y1="0.490437" x1="0.415917" id="d" xlink:href="#b"/>
		     </defs>
		     <g>
		      <title>Layer 1</title>
		      <rect id="svg_1" fill="#fff" width="12.625" height="14.5" x="411.279" y="508.575"/>
		      <path stroke="url(#d)" id="svg_2" stroke-linecap="round" stroke-width="1.1" fill="url(#c)" d="m14.095833,1.55c-6.846875,0 -12.545833,5.691 -12.545833,11.866c0,2.778 1.629167,6.308 2.80625,8.746l9.69375,17.872l9.647916,-17.872c1.177083,-2.438 2.852083,-5.791 2.852083,-8.746c0,-6.175 -5.607291,-11.866 -12.454166,-11.866zm0,7.155c2.691667,0.017 4.873958,2.122 4.873958,4.71s-2.182292,4.663 -4.873958,4.679c-2.691667,-0.017 -4.873958,-2.09 -4.873958,-4.679c0,-2.588 2.182292,-4.693 4.873958,-4.71z"/>
		      <path id="svg_3" fill="none" stroke-opacity="0.122" stroke-linecap="round" stroke-width="1.1" stroke="#fff" d="m347.488007,453.719c-5.944,0 -10.938,5.219 -10.938,10.75c0,2.359 1.443,5.832 2.563,8.25l0.031,0.031l8.313,15.969l8.25,-15.969l0.031,-0.031c1.135,-2.448 2.625,-5.706 2.625,-8.25c0,-5.538 -4.931,-10.75 -10.875,-10.75zm0,4.969c3.168,0.021 5.781,2.601 5.781,5.781c0,3.18 -2.613,5.761 -5.781,5.781c-3.168,-0.02 -5.75,-2.61 -5.75,-5.781c0,-3.172 2.582,-5.761 5.75,-5.781z"/>
		     </g>
		    </svg>
		  `
		}

		const customTextSVG = (text, width, height, fontSize, color, opacity, halo_color, halo_width, halo_blur) => {
		  return `
		    <svg xmlns="http://www.w3.org/2000/svg">
		      <style>
		        .heavy { font: ${fontSize}px sans-serif; opacity: ${opacity}; textAlign: 'left'; }
		      </style>
		      <text x="0" y="${height}" stroke="${halo_color}" stroke-width="${halo_width}" stroke-opacity="${halo_blur}" fill="${color}" textLength="${width}" class="heavy">${text ? text : 'New Text'}</text>
		    </svg>
		  `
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

	const leafletIconSVG = (color) => {
	  return `
	    <svg width="28" height="41" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
	     <defs>
	      <linearGradient id="b">
	       <stop stop-color="${color}" offset="0"/>
	       <stop stop-color="${color}" offset="1"/>
	      </linearGradient>
	      <linearGradient id="a">
	       <stop stop-color="${color}" offset="0"/>
	       <stop stop-color="${color}" offset="1"/>
	      </linearGradient>
	      <linearGradient y2="-0.004651" x2="0.498125" y1="0.971494" x1="0.498125" id="c" xlink:href="#a"/>
	      <linearGradient y2="-0.004651" x2="0.415917" y1="0.490437" x1="0.415917" id="d" xlink:href="#b"/>
	     </defs>
	     <g>
	      <title>Layer 1</title>
	      <rect id="svg_1" fill="#fff" width="12.625" height="14.5" x="411.279" y="508.575"/>
	      <path stroke="url(#d)" id="svg_2" stroke-linecap="round" stroke-width="1.1" fill="url(#c)" d="m14.095833,1.55c-6.846875,0 -12.545833,5.691 -12.545833,11.866c0,2.778 1.629167,6.308 2.80625,8.746l9.69375,17.872l9.647916,-17.872c1.177083,-2.438 2.852083,-5.791 2.852083,-8.746c0,-6.175 -5.607291,-11.866 -12.454166,-11.866zm0,7.155c2.691667,0.017 4.873958,2.122 4.873958,4.71s-2.182292,4.663 -4.873958,4.679c-2.691667,-0.017 -4.873958,-2.09 -4.873958,-4.679c0,-2.588 2.182292,-4.693 4.873958,-4.71z"/>
	      <path id="svg_3" fill="none" stroke-opacity="0.122" stroke-linecap="round" stroke-width="1.1" stroke="#fff" d="m347.488007,453.719c-5.944,0 -10.938,5.219 -10.938,10.75c0,2.359 1.443,5.832 2.563,8.25l0.031,0.031l8.313,15.969l8.25,-15.969l0.031,-0.031c1.135,-2.448 2.625,-5.706 2.625,-8.25c0,-5.538 -4.931,-10.75 -10.875,-10.75zm0,4.969c3.168,0.021 5.781,2.601 5.781,5.781c0,3.18 -2.613,5.761 -5.781,5.781c-3.168,-0.02 -5.75,-2.61 -5.75,-5.781c0,-3.172 2.582,-5.761 5.75,-5.781z"/>
	     </g>
	    </svg>
	  `
	}

})( jQuery );
