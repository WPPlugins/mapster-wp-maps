class MapsterConstants {

  returnStyleProviders() {
    const styleProviders = [{
        id : 'streets',
        style : 'mapbox://styles/mapbox/streets-v10',
      },{
        id : 'outdoors',
        style : 'mapbox://styles/mapbox/outdoors-v10',
      },{
        id : 'light',
        style : 'mapbox://styles/mapbox/light-v9',
      },{
        id : 'dark',
        style : 'mapbox://styles/mapbox/dark-v9',
      },{
        id : 'satellite',
        style : 'mapbox://styles/mapbox/satellite-v9',
      },{
        id : 'satellite-streets',
        style : 'mapbox://styles/mapbox/satellite-streets-v10',
      },{
        id : 'empty',
        style : {
          'version': 8,
          "glyphs": "https://fonts.openmaptiles.org/{fontstack}/{range}.pbf",
          'sources': {},
          'layers': [{
            'id': 'background',
            'type': 'background',
            'paint': {
              'background-color' : 'rgba(255,255,255,1)'
            }
          }]
        },
      },{
        id : 'open-street-map',
        style : this.returnJsonStyle(
          'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        )
      },{
        id : 'open-topo-map',
        style : this.returnJsonStyle(
          'https://a.tile.opentopomap.org/{z}/{x}/{y}.png',
          'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
        )
      },{
        id : 'cyclo-osm',
        style : this.returnJsonStyle(
          'https://a.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png',
          '<a href="https://github.com/cyclosm/cyclosm-cartocss-style/releases" title="CyclOSM - Open Bicycle render">CyclOSM</a> | Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        )
      },{
        id : 'toner-stamen',
        style : this.returnJsonStyle(
          'https://stamen-tiles.a.ssl.fastly.net/toner/{z}/{x}/{y}.png',
          'Map tiles by <a href="http://stamen.com">Stamen Design</a>, <a href="http://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> &mdash; Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        )
      },{
        id : 'watercolor-stamen',
        style : this.returnJsonStyle(
          'https://stamen-tiles.a.ssl.fastly.net/watercolor/{z}/{x}/{y}.png',
          'Map tiles by <a href="http://stamen.com">Stamen Design</a>, <a href="http://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> &mdash; Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        )
      },{
        id : 'terrain-stamen',
        style : this.returnJsonStyle(
          'https://stamen-tiles.a.ssl.fastly.net/terrain/{z}/{x}/{y}.png',
          'Map tiles by <a href="http://stamen.com">Stamen Design</a>, <a href="http://creativecommons.org/licenses/by/3.0">CC BY 3.0</a> &mdash; Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        )
      },{
        id : 'blank-map',
        style : this.returnJsonStyle(
          'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        )
      }
    ];
    return styleProviders
  }

  returnJsonStyle(url, attribution) {
    return {
      'version': 8,
      "glyphs": "https://fonts.openmaptiles.org/{fontstack}/{range}.pbf",
      'sources': {
        'raster-tiles': {
        'type': 'raster',
        'tiles': [
            url
          ],
          'tileSize': 256,
          'attribution': attribution
        }
      },
      'layers': [
        {
        'id': 'simple-tiles',
        'type': 'raster',
        'source': 'raster-tiles',
        'minzoom': 0,
        'maxzoom': 22
        }
      ]
    }
  }

  loaderHTML() {
    return `
			<div class="mapster-map-loader">
				<svg width="38" height="38" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg" stroke="#333">
					<g fill="none" fill-rule="evenodd">
							<g transform="translate(1 1)" stroke-width="2">
									<circle stroke-opacity=".5" cx="18" cy="18" r="18"/>
									<path d="M36 18c0-9.94-8.06-18-18-18">
											<animateTransform
													attributeName="transform"
													type="rotate"
													from="0 18 18"
													to="360 18 18"
													dur="1s"
													repeatCount="indefinite"/>
									</path>
							</g>
					</g>
				</svg>
			</div>
		`
  }
}
