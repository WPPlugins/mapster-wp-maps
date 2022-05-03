class MapsterContainer {

  constructor(post_id, single_feature_id, MapsterMap) {
    this.core = {};
    this.MapsterMap = MapsterMap;

    // Post details
    this.post_id = post_id;
    this.single_feature_id = single_feature_id;
    // Map Variable Holdings
    this.postResponse;
    this.mapLibrary;
    this.markers = [];
    this.controls = [];
    // Clicking and hovering
    this.clickedEvent;
    this.clickedFeature;
    this.clickedPopup;
    this.clickedMarker;
    this.hoveredEvent;
    this.hoveredFeature;
    this.hoveredPopup;
    this.hoveredMarker;
    this.tempHoverMarker;
    this.map;
    // For admin editor
    this.postResponseAdmin;
    this.adminFeatures;

    this.defineCore();
  }

  defineCore() {
    const Core = new MapsterCore();
    this.core['set_accesstokendefault']                   = {  args :  [],
                                                               hook : 'access_token_set',
																															 func : Core.setDefaultAccessToken }
    this.core['define_postResponse']                      = {  args :  ['post_id', 'single_feature_id'],
                                                               hook : 'data_fetched',
																															 func : Core.getPostData, promise : true }
    this.core['set_mapSize']                              = {  args :  ['post_id', 'postResponse.map.layout'],
                                                               hook : 'map_size_set',
																															 func : Core.setMapSize }
    this.core['define_mapLibrary']                        = {  args :  ['postResponse.map.map_type'],
                                                               hook : 'map_library_set',
																															 func : Core.setMapType }
    this.core['define_map']                               = {  args :  ['post_id', 'mapLibrary', 'postResponse.map', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons'],
                                                               hook : 'map_set',
																															 func : Core.setMap }
    this.core['set_jquery_events']                        = {  args :  [],
                                                               hook : 'jquery_events_set',
																															 func : Core.setJqueryEvents }
    this.core['set_loader']                               = {  args :  ['post_id'],
                                                               hook : 'loading_icon_started',
																															 func : Core.setLoader }
    this.core['set_loaderdone']                           = {  args :  ['post_id'],
                                                               hook : 'loading_icon_done',
																															 func : Core.setLoaderDone }
    this.core['set_mapresize']                            = {  args :  ['map'],
                                                               hook : 'map_resize_set',
																															 func : Core.setMapResize }
    this.core['set_mapfeatures']                          = {  args :  ['map', 'postResponse.map.map_type.map_provider', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons'],
                                                               hook : 'map_features_set',
																															 func : Core.setFeaturesToMap, callback : this.MapsterMap.setLayerEvents }
    this.core['define_markers']                           = {  args :  ['map', 'markers', 'mapLibrary', 'postResponse.locations'],
                                                               hook : 'map_markers_set',
																															 func : Core.setMarkersToMap, callback : this.MapsterMap.setMarkerEvents  }
    this.core['define_controls.zoomControl']              = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.zoom_control'],
                                                               hook : 'zoom_control_set',
																															 func : Core.setZoomControl }
    this.core['define_controls.geocoderControl']          = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.geocoder_control'],
                                                               hook : 'geocoder_control_set',
																															 func : Core.setGeocoderControl }
    this.core['define_controls.directionsControl']        = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.directions_control'],
                                                               hook : 'directions_control_set',
																															 func : Core.setDirectionsControl }
    this.core['define_controls.3dControl']                = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.3d_control'],
                                                               hook : '3d_control_set',
																															 func : Core.set3DControl }
    this.core['define_controls.scaleControl']             = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.scale_control'],
                                                               hook : 'scale_control_set',
																															 func : Core.setScaleControl }
    this.core['define_controls.geolocationControl']       = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.geolocation_control'],
                                                               hook : 'geolocation_control_set',
																															 func : Core.setGeolocationControl }
    this.core['define_controls.fullscreenControl']        = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.fullscreen_control'],
                                                               hook : 'fullscreen_control_set',
																															 func : Core.setFullscreenControl }
    this.core['define_controls.downloadControl']          = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.download_control', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons'],
                                                               hook : 'download_control_set',
																															 func : Core.setDownloadControl }
    this.core['define_controls.customSearchControl']      = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.filter.custom_search_filter', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons'],
                                                               hook : 'customSearch_control_set',
																															 func : Core.setCustomSearchFilterControl }
    this.core['define_controls.filterDropdownControl']    = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.filter.filter_dropdown', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons', 'markers'],
                                                               hook : 'filterDropdown_control_set',
																															 func : Core.setFilterDropdownControl }
    this.core['define_controls.categoryFilterControl']    = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.filter.category_filter', 'markers', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons', 'postResponse.map.map_type.map_provider', 'postResponse.map.circle_clustering', 'postResponse.map.label_icon_clustering', 'postResponse.map.marker_clustering'],
                                                               hook : 'categoryFilter_control_set',
																															 func : Core.setCategoryFilterControl }
    this.core['define_controls.listControl']              = {  args :  ['map', 'mapLibrary', 'controls', 'postResponse.map.list', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons', 'markers' ],
                                                               hook : 'list_control_set',
																															 func : Core.setListControl }
    this.core['set_clustering']                           = {  args :  ['map', 'postResponse.map.map_type.map_provider', 'postResponse.map.cluster_options', 'postResponse.map.circle_clustering', 'postResponse.map.label_icon_clustering', 'postResponse.map.marker_clustering', 'markers', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons'],
                                                               hook : 'map_clustering_set',
																															 func : Core.doClustering }
    this.core['set_customscripts']                        = {  args :  ['map', 'postResponse.map.javascript', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons'],
                                                               hook : 'custom_scripts_set',
																															 func : Core.loadCustomScripts }
    // On demand
    this.core['set_interactivity']                        = {  args :  ['map', 'postResponse.map.zoom_on_scroll', 'postResponse.map.interactivity'],
                                                               hook : 'interactivity_set',
																															 func : Core.setInteractivity }
    this.core['set_mapstyle']                             = {  args :  ['map', 'postResponse.map.map_type'],
                                                               hook : 'map_style_set',
																															 func : Core.setMapStyle, callback : this.MapsterMap.idleReload }
    this.core['set_terrain']                              = {  args :  ['map', 'postResponse.map.map_type.map_provider', 'postResponse.map.map_type.terrain'],
                                                               hook : 'map_terrain_set',
																															 func : Core.loadTerrain }
    this.core['set_projection']                           = {  args :  ['map', 'postResponse.map.map_type.map_provider', 'postResponse.map.map_type.projection'],
                                                               hook : 'map_projection_set',
																															 func : Core.loadProjection }
    // Events responses
    this.core['define_clickedFeature']                    = {  args :  ['map', 'postResponse.map.interactivity', 'clickedEvent', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons',],
                                                               hook : 'layer_feature_clicked',
																															 func : Core.layerClick }
    this.core['set_storelocatorclick']                    = {  args :  ['clickedFeature', 'postResponse.map.list.store_locator_options'],
                                                               hook : '',
																															 func : Core.storeLocatorClick }
    this.core['set_sidebarclick']                         = {  args :  ['post_id', 'clickedFeature', 'postResponse.map.list.store_locator_options', 'postResponse.map.open_popups_in_sidebar'],
                                                               hook : '',
																															 func : Core.sidebarClick }
    this.core['define_clickedPopup']                      = {  args :  ['map', 'mapLibrary', 'clickedPopup', 'clickedFeature', 'clickedEvent', 'postResponse.map.list.store_locator_options', 'postResponse.map.open_popups_in_sidebar'],
                                                               hook : 'popup_opened_from_layer_click',
																															 func : Core.popupClick }
    this.core['define_hoveredFeature']                    = {  args :  ['map', 'postResponse.map.interactivity', 'hoveredEvent', 'postResponse.locations', 'postResponse.lines', 'postResponse.polygons'],
                                                               hook : 'layer_feature_hovered',
																															 func : Core.layerHover }
    this.core['set_hoverEffects']                         = {  args :  ['map', 'postResponse.map.interactivity', 'hoveredFeature'],
                                                               hook : '',
																															 func : Core.layerHoverEffect }
    this.core['define_hoveredPopup']                      = {  args :  ['map', 'mapLibrary', 'hoveredPopup', 'hoveredFeature', 'hoveredEvent', 'postResponse.map.list.store_locator_options', 'postResponse.map.open_popups_in_sidebar'],
                                                               hook : 'popup_opened_from_layer_hover',
																															 func : Core.popupHover }
    this.core['set_hoverEffectsOff']                      = {  args :  ['map', 'postResponse.map.interactivity', 'hoveredFeature'],
                                                               hook : '',
																															 func : Core.layerHoverEffectOff }
    this.core['set_hoveredPopupOff']                      = {  args :  ['hoveredFeature', 'hoveredPopup'],
                                                               hook : 'popup_closed_from_layer_hover',
																															 func : Core.removePopupHover }
    this.core['set_externallink']                         = {  args :  ['clickedFeature'],
                                                               hook : 'external_link_opened',
																															 func : Core.externalClickLayer }
    this.core['define_clickedFeature_fromMarker']         = {  args :  ['clickedMarker', 'postResponse.map.interactivity'],
                                                               hook : 'marker_feature_clicked',
																															 func : Core.markerClick }
    this.core['define_hoveredFeature_fromMarker']         = {  args :  ['hoveredMarker', 'postResponse.map.interactivity'],
                                                               hook : 'marker_feature_hovered',
																															 func : Core.markerHover }
    this.core['define_tempHoverMarker']                   = {  args :  ['map', 'mapLibrary', 'postResponse.map.interactivity', 'hoveredMarker'],
                                                               hook : '',
																															 func : Core.markerHoverEffect }
    this.core['define_clickedPopup_fromMarker']           = {  args :  ['mapLibrary', 'clickedMarker', 'clickedFeature', 'postResponse.map.list.store_locator_options', 'postResponse.map.open_popups_in_sidebar'],
                                                               hook : 'popup_opened_from_marker_click',
																															 func : Core.openMarkerClickPopup }
    this.core['define_hoveredPopup_fromMarker']           = {  args :  ['mapLibrary', 'hoveredMarker', 'hoveredFeature'],
                                                               hook : 'popup_opened_from_marker_hover',
																															 func : Core.openMarkerHoverPopup }
    this.core['set_hoverEffectsOff_fromMarker']           = {  args :  ['tempHoverMarker', 'hoveredMarker'],
                                                               hook : '',
																															 func : Core.markerHoverEffectOff }
    this.core['set_hoveredPopupOff_fromMarker']           = {  args :  ['hoveredMarker', 'hoveredFeature'],
                                                               hook : 'popup_closed_from_marker_hover',
																															 func : Core.removeMarkerHoverPopup }
    // Admin only
    this.core['define_adminFeatures']                     = {  args :  ['postResponseAdmin.locations_ids', 'postResponseAdmin.lines_ids', 'postResponseAdmin.polygons_ids', 'postResponse.cats'],
                                                               hook : '',
																															 func : Core.getFeaturesAdmin, promise : true }
    this.core['define_postResponse.locations']            = {  args :  ['adminFeatures'],
                                                               hook : 'locations_fetched',
																															 func : Core.sortLocations }
    this.core['define_postResponse.lines']                = {  args :  ['adminFeatures'],
                                                               hook : 'lines_fetched',
																															 func : Core.sortLines }
    this.core['define_postResponse.polygons']             = {  args :  ['adminFeatures'],
                                                               hook : 'polygons_fetched',
																															 func : Core.sortPolygons }
  }

  doCore(functionName) {
    // Sorts by priority and runs in order from low to high number
    let args = this.core[functionName].args;
    let func = this.core[functionName].func;
    // Dynamically set arguments from latest "this" object
    let generatedArgs = {};
    for(var ii=0; ii < args.length; ii++) {
      let splitArg = args[ii].split('.');
      generatedArgs[splitArg[splitArg.length - 1]] = this.getObjectProperty(this, args[ii]);
    }
    // Return promise in the case of awaiting functions
    if(this.core[functionName].promise) {
      return Promise.resolve(func(generatedArgs)).then(response => {
        this.defineThisObject(functionName, response);
        if(this.core[functionName].callback) {
          this.core[functionName].callback(this, this.MapsterMap);
        }
        if(this.core[functionName].hook) {
          this.MapsterMap.runHookActions(functionName, response)
        }
      });
    } else {
      const response = func(generatedArgs)
      this.defineThisObject(functionName, response);
      if(this.core[functionName].callback) {
        this.core[functionName].callback(this, this.MapsterMap);
      }
      if(this.core[functionName].hook) {
        this.MapsterMap.runHookActions(functionName, response)
      }
      return response;
    }
  }

  registerListener(jQueryElement, eventType, objectRef, actionSet) {
    this.setStarterValue(jQueryElement, eventType, objectRef);
    jQuery(document).on('change', eventType !== 'select' ? jQueryElement : jQueryElement.replace('select', ':input'), () => {
      if(eventType === 'check') {
        this.setObjectProperty(this, objectRef, jQuery(jQueryElement).is(':checked'));
      }
      if(eventType === 'val') {
        this.setObjectProperty(this, objectRef, jQuery(jQueryElement).val());
      }
      if(eventType === 'select') {
        this.setObjectProperty(this, objectRef, jQuery(jQueryElement).select2('data').map(item => item.id));
      }
      if(actionSet && actionSet.length > 0) {
        for(var i=0; i < actionSet.length; i++) {
          if(this.core[actionSet[i]].promise) {
            this.MapsterMap.doCoreAndRunActions(actionSet[i]).then(() => {
              for(var ii=i+1; ii < actionSet.length; ii++) {
                this.MapsterMap.doCoreAndRunActions(actionSet[ii])
              }
            })
            break;
          } else {
            this.MapsterMap.doCoreAndRunActions(actionSet[i]);
          }
        }
      }
    })
  }

  setStarterValue(jQueryElement, eventType, objectRef) {
    if(eventType === 'check') {
      this.setObjectProperty(this, objectRef, jQuery(jQueryElement).is(':checked'))
    }
    if(eventType === 'val') {
      this.setObjectProperty(this, objectRef, jQuery(jQueryElement).val())
    }
    if(eventType === 'select') {
      this.setObjectProperty(this, objectRef, jQuery(jQueryElement).select2('data').map(item => item.id));
    }
  }

  defineThisObject(functionName, response) {
    if(functionName.indexOf('define_') > -1) {
      this.setObjectProperty(this, functionName.split('_')[1], response)
    }
  }

  getObjectProperty(t, path) {
    return path.split(".").reduce((r, k) => r?.[k], t)
  }

  setObjectProperty(t, path, val) {
    path.split(".").reduce((r, k) => {
      if(k === path.split('.')[path.split('.').length - 1]) {
        r[k] = val;
      }
      if(r[k] === undefined) {
        if(k === path.split('.')[path.split('.').length - 1]) {
          r[k] = '';
        } else {
          r[k] = {};
        }
      }
      return r?.[k];
    }, t)
  }

}
