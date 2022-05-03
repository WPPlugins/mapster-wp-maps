class MapsterMap {

  constructor(post_id, isPublic, single_feature_id) {
    this.MapsterContainer = new MapsterContainer(post_id, single_feature_id, this);
    // Post details
    this.post_id = post_id;
    this.isPublic = isPublic;

    if(!this.isPublic) {
      this.registerAdminEventListeners();
    }
  }

  preInitMap() {
    if(this.isPublic) {
      return this.doCoreAndRunActions('define_postResponse');
    } else {
      return this.doCoreAndRunActions('define_adminFeatures');
    }
  }

  init() {
    this.preInitMap().then(() => {

      if(!this.isPublic) {
        this.doCoreAndRunActions('set_accesstokendefault');
        this.doCoreAndRunActions('define_postResponse.locations');
        this.doCoreAndRunActions('define_postResponse.lines');
        this.doCoreAndRunActions('define_postResponse.polygons');
      }

      this.initMap();

      this.MapsterContainer.map.on('load', () => {
        this.postLoad();
      })

    });
  }

  initMap() {
    if(this.isPublic) {
      this.doCoreAndRunActions('set_mapSize');
    }
    this.doCoreAndRunActions('define_mapLibrary');
    this.doCoreAndRunActions('define_map');
    this.doCoreAndRunActions('set_jquery_events');
    this.doCoreAndRunActions('set_loader');
    if(this.isPublic) {
      this.doCoreAndRunActions('set_interactivity');
    }
  }

  postLoad() {
    this.doCoreAndRunActions('set_mapresize');
    this.doCoreAndRunActions('set_terrain');
    this.doCoreAndRunActions('set_mapfeatures')
    this.doCoreAndRunActions('define_markers')
    this.setControls();
    this.doCoreAndRunActions('set_clustering')
    this.doCoreAndRunActions('set_loaderdone')
    this.doCoreAndRunActions('set_customscripts')
  }

  setControls() {
    this.doCoreAndRunActions('define_controls.zoomControl');
    this.doCoreAndRunActions('define_controls.geocoderControl');
    this.doCoreAndRunActions('define_controls.directionsControl');
    this.doCoreAndRunActions('define_controls.3dControl');
    this.doCoreAndRunActions('define_controls.scaleControl');
    this.doCoreAndRunActions('define_controls.geolocationControl');
    this.doCoreAndRunActions('define_controls.fullscreenControl');
    this.doCoreAndRunActions('define_controls.downloadControl');
    this.doCoreAndRunActions('define_controls.customSearchControl');
    this.doCoreAndRunActions('define_controls.filterDropdownControl');
    this.doCoreAndRunActions('define_controls.categoryFilterControl');
    this.doCoreAndRunActions('define_controls.listControl');
  }


  idleReload(MapsterContainerInstance, thisInstance) {
    MapsterContainerInstance.map.once('idle', () => {
      thisInstance.doCoreAndRunActions('set_loader');
      thisInstance.doCoreAndRunActions('set_terrain');
      thisInstance.doCoreAndRunActions('set_mapfeatures')
      thisInstance.doCoreAndRunActions('define_markers')
      thisInstance.doCoreAndRunActions('set_clustering')
      thisInstance.doCoreAndRunActions('set_loaderdone')
    })
  }

  setLayerEvents(MapsterContainerInstance, thisInstance) {
    const layerNames = ['symbol', 'circle', 'line', 'fill'];
    layerNames.forEach(name => {
      MapsterContainerInstance.map.on('click', name, (e) => {
        MapsterContainerInstance.clickedEvent = e;
        thisInstance.doCoreAndRunActions('define_clickedFeature')
        thisInstance.doCoreAndRunActions('set_storelocatorclick')
        thisInstance.doCoreAndRunActions('set_sidebarclick')
        thisInstance.doCoreAndRunActions('set_externallink')
        thisInstance.doCoreAndRunActions('define_clickedPopup')
      })
      MapsterContainerInstance.map.on('mousemove', name, (e) => {
        MapsterContainerInstance.hoveredEvent = e;
        thisInstance.doCoreAndRunActions('define_hoveredFeature');
        thisInstance.doCoreAndRunActions('set_hoverEffects');
        thisInstance.doCoreAndRunActions('define_hoveredPopup')
      })
      MapsterContainerInstance.map.on('mouseout', name, (e) => {
        thisInstance.doCoreAndRunActions('set_hoverEffectsOff');
        thisInstance.doCoreAndRunActions('set_hoveredPopupOff');
      });
    })
  }

  setMarkerEvents(MapsterContainerInstance, thisInstance) {
    MapsterContainerInstance.markers.forEach(marker => {
      marker.getElement().addEventListener('click', () => {
        MapsterContainerInstance.clickedMarker = marker;
        thisInstance.doCoreAndRunActions('define_clickedFeature_fromMarker')
        thisInstance.doCoreAndRunActions('set_storelocatorclick')
        thisInstance.doCoreAndRunActions('set_sidebarclick')
        thisInstance.doCoreAndRunActions('set_externallink')
        thisInstance.doCoreAndRunActions('define_clickedPopup_fromMarker')
      });
      marker.getElement().addEventListener('mouseenter', (e) => {
        MapsterContainerInstance.hoveredMarker = marker;
        thisInstance.doCoreAndRunActions('define_hoveredFeature_fromMarker')
        thisInstance.doCoreAndRunActions('define_tempHoverMarker');
        thisInstance.doCoreAndRunActions('define_hoveredPopup_fromMarker')
      })
      marker.getElement().addEventListener('mouseleave', (e) => {
        thisInstance.doCoreAndRunActions('set_hoverEffectsOff_fromMarker');
        thisInstance.doCoreAndRunActions('set_hoveredPopupOff_fromMarker');
      });
    })
  }

  doCoreAndRunActions(functionName) {
    return this.MapsterContainer.doCore(functionName);
  }

  runHookActions(hookName, args) {
    if(window.mwm) {
      let hookString = this.MapsterContainer.core[hookName].hook;
      const fullHook = `${hookString}/mapster-${this.isPublic ? this.post_id : 'admin'}`
      if(window.mwm.actions[fullHook]) {
        const funcs = window.mwm.actions[fullHook].funcs;
        if(window.mwm.actions[fullHook].funcs.length > 0) {
          for(var i=0; i < window.mwm.actions[fullHook].funcs.length; i++) {
            window.mwm.actions[fullHook].funcs[i].func(args);
          }
        }
      } else if(window.mwm.actions[hookString]) {
        const funcs = window.mwm.actions[hookString].funcs;
        if(window.mwm.actions[hookString].funcs.length > 0) {
          for(var i=0; i < window.mwm.actions[hookString].funcs.length; i++) {
            window.mwm.actions[hookString].funcs[i].func(args);
          }
        }
      }
    }
  }

  // Admin functions
  registerAdminEventListeners() {
    // Interactivity
    this.MapsterContainer.registerListener(`.acf-field[data-name="zoom_on_scroll"] :input`, 'check', 'postResponse.map.zoom_on_scroll');
    this.MapsterContainer.registerListener(`.acf-field[data-name="interactivity"] :input`, 'check', 'postResponse.map.interactivity');
    this.MapsterContainer.registerListener(`.acf-field[data-name="open_popups_in_sidebar"] :input`, 'check', 'postResponse.map.open_popups_in_sidebar');
    // Controls
    this.MapsterContainer.registerListener(`.acf-field[data-name="zoom_control"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.zoom_control.enable', ['define_controls.zoomControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="zoom_control"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.zoom_control.position', ['define_controls.zoomControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="3d_control"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.3d_control.enable', ['define_controls.3dControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="3d_control"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.3d_control.position', ['define_controls.3dControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="scale_control"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.scale_control.enable', ['define_controls.scaleControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="scale_control"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.scale_control.position', ['define_controls.scaleControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="geolocation_control"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.geolocation_control.enable', ['define_controls.geolocationControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="geolocation_control"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.geolocation_control.position', ['define_controls.geolocationControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="fullscreen_control"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.fullscreen_control.enable', ['define_controls.fullscreenControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="fullscreen_control"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.fullscreen_control.position', ['define_controls.fullscreenControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="download_control"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.download_control.enable', ['define_controls.downloadControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="download_control"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.download_control.position', ['define_controls.downloadControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="download_control"] .acf-field[data-name="interact_with_filters"] :input`, 'check', 'postResponse.map.download_control.interact_with_filters', ['define_controls.downloadControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="download_control"] .acf-field[data-name="notify_on_download"] :input`, 'val', 'postResponse.map.download_control.notify_on_download', ['define_controls.downloadControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="geocoder_control"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.geocoder_control.enable', ['define_controls.geocoderControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="geocoder_control"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.geocoder_control.position', ['define_controls.geocoderControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="geocoder_control"] .acf-field[data-name="limit_results"] :input`, 'val', 'postResponse.map.geocoder_control.limit_results', ['define_controls.geocoderControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="directions_control"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.directions_control.enable', ['define_controls.directionsControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="directions_control"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.directions_control.position', ['define_controls.directionsControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="directions_control"] .acf-field[data-name="unit"] :input`, 'val', 'postResponse.map.directions_control.unit', ['define_controls.directionsControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="directions_control"] .acf-field[data-name="profile"] :input`, 'val', 'postResponse.map.directions_control.profile', ['define_controls.directionsControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="directions_control"] .acf-field[data-name="placeholderOrigin"] :input`, 'val', 'postResponse.map.directions_control.placeholderOrigin', ['define_controls.directionsControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="custom_search_filter"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.filter.custom_search_filter.enable', ['define_controls.customSearchControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="custom_search_filter"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.filter.custom_search_filter.position', ['define_controls.customSearchControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="custom_search_filter"] .acf-field[data-name="include_geocoder"] :input`, 'check', 'postResponse.map.filter.custom_search_filter.include_geocoder', ['define_controls.customSearchControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="custom_search_filter"] .acf-field[data-name="countries"] :input`, 'val', 'postResponse.map.filter.custom_search_filter.countries', ['define_controls.customSearchControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="filter_dropdown"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.filter.filter_dropdown.enable', ['define_controls.filterDropdownControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="filter_dropdown"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.filter.filter_dropdown.position', ['define_controls.filterDropdownControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="filter_dropdown"] .acf-field[data-name="placeholder"] :input`, 'val', 'postResponse.map.filter.filter_dropdown.placeholder', ['define_controls.filterDropdownControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="category_filter"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.filter.category_filter.enable', ['define_controls.categoryFilterControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="category_filter"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.filter.category_filter.position', ['define_controls.categoryFilterControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="category_filter"] .acf-field[data-name="initial_visibility"] :input`, 'check', 'postResponse.map.filter.category_filter.initial_visibility', ['define_controls.categoryFilterControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="category_filter"] .acf-field[data-name="functionality"] :input`, 'val', 'postResponse.map.filter.category_filter.functionality', ['define_controls.categoryFilterControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="category_filter"] .acf-field[data-name="independent_children"] :input`, 'check', 'postResponse.map.filter.category_filter.independent_children', ['define_controls.categoryFilterControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="category_filter"] .acf-field[data-name="category_display"] :input`, 'val', 'postResponse.map.filter.category_filter.category_display', ['define_controls.categoryFilterControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="category_filter"] .acf-field[data-name="checkbox_display"] :input`, 'val', 'postResponse.map.filter.category_filter.checkbox_display', ['define_controls.categoryFilterControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="category_filter"] .acf-field[data-name="pre_selected_categories"] :input`, 'val', 'postResponse.map.filter.category_filter.pre_selected_categories', ['define_controls.categoryFilterControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="list"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.list.enable', ['define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="list"] .acf-field[data-name="position"] :input`, 'val', 'postResponse.map.list.position', ['define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="list"] .acf-field[data-name="units"] :input`, 'val', 'postResponse.map.list.units', ['define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="list"] .acf-field[data-name="show_distance"] :input`, 'check', 'postResponse.map.list.show_distance', ['define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="list"] .acf-field[data-name="sort_by_distance"] :input`, 'check', 'postResponse.map.list.sort_by_distance', ['define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="list"] .acf-field[data-name="listing_type"] :input`, 'val', 'postResponse.map.list.listing_type', ['define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="list"] .acf-field[data-name="number_of_locations"] :input`, 'val', 'postResponse.map.list.number_of_locations', ['define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="list"] .acf-field[data-name="store_locator_options"] .acf-field[data-name="enable"] :input`, 'check', 'postResponse.map.list.store_locator_options.enable', ['define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="list"] .acf-field[data-name="store_locator_options"] .acf-field[data-name="sort_hours_by_day"] :input`, 'check', 'postResponse.map.list.store_locator_options.sort_hours_by_day', ['define_controls.listControl']);
    // Features
    this.MapsterContainer.registerListener(`.acf-field[data-name="locations"] select`, 'select', 'postResponseAdmin.locations_ids', ['define_adminFeatures', 'define_postResponse.locations', 'set_mapfeatures', 'define_markers', 'define_controls.customSearchControl', 'define_controls.filterDropdownControl', 'define_controls.categoryFilterControl', 'define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="lines"] select`, 'select', 'postResponseAdmin.lines_ids', ['define_adminFeatures', 'define_postResponse.lines', 'set_mapfeatures', 'define_markers', 'define_controls.customSearchControl', 'define_controls.filterDropdownControl', 'define_controls.categoryFilterControl', 'define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="polygons"] select`, 'select', 'postResponseAdmin.polygons_ids', ['define_adminFeatures', 'define_postResponse.polygons', 'set_mapfeatures', 'define_markers', 'define_controls.customSearchControl', 'define_controls.filterDropdownControl', 'define_controls.categoryFilterControl', 'define_controls.listControl']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="add_by_category"] select`, 'select', 'postResponse.cats', ['define_adminFeatures', 'define_postResponse.locations', 'define_postResponse.lines', 'define_postResponse.polygons', 'set_mapfeatures', 'define_markers', 'define_controls.customSearchControl', 'define_controls.filterDropdownControl', 'define_controls.categoryFilterControl', 'define_controls.listControl']);
    // Mapview
    this.MapsterContainer.registerListener(`.acf-field[data-name="manual_latitude"] :input`, 'val', 'postResponse.map.view.manual_latitude');
    this.MapsterContainer.registerListener(`.acf-field[data-name="manual_longitude"] :input`, 'val', 'postResponse.map.view.manual_longitude');
    this.MapsterContainer.registerListener(`.acf-field[data-name="manual_zoom"] :input`, 'val', 'postResponse.map.view.manual_zoom');
    this.MapsterContainer.registerListener(`.acf-field[data-name="manual_pitch"] :input`, 'val', 'postResponse.map.view.manual_pitch');
    this.MapsterContainer.registerListener(`.acf-field[data-name="manual_rotation"] :input`, 'val', 'postResponse.map.view.manual_rotation');
    this.MapsterContainer.registerListener(`.acf-field[data-name="initial_load"] :input`, 'val', 'postResponse.map.view.initial_load');
    // Clustering
    this.MapsterContainer.registerListener(`.acf-field[data-name="circle_clustering"] :input`, 'check', 'postResponse.map.circle_clustering');
    this.MapsterContainer.registerListener(`.acf-field[data-name="label_icon_clustering"] :input`, 'check', 'postResponse.map.label_icon_clustering');
    // Map Settings
    this.MapsterContainer.registerListener(`.acf-field[data-name="map_provider"] :input`, 'val', 'postResponse.map.map_type.map_provider', ['define_mapLibrary']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="map_tile_style_access_token"] :input`, 'val', 'postResponse.map.map_type.map_tile_style_access_token', ['set_mapstyle']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="map_tile_style_no_access_token"] :input`, 'val', 'postResponse.map.map_type.map_tile_style_no_access_token', ['set_mapstyle']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="access_token"] :input`, 'val', 'postResponse.map.map_type.access_token');
    this.MapsterContainer.registerListener(`.acf-field[data-name="custom_mapbox_style"] :input`, 'val', 'postResponse.map.map_type.custom_mapbox_style', ['set_mapstyle']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="duplicate_horizontally"] :input`, 'check', 'postResponse.map.layout.duplicate_horizontally');
    this.MapsterContainer.registerListener(`.acf-field[data-name="terrain"] :input`, 'check', 'postResponse.map.map_type.terrain', ['set_terrain']);
    this.MapsterContainer.registerListener(`.acf-field[data-name="projection"] :input`, 'val', 'postResponse.map.map_type.projection', ['set_projection']);
  }

}

class MapsterPublic {
    constructor() {
      this.actions = {};
    }

    add_action(hookName, func) {
      if(!this.actions[hookName]) {
        this.actions[hookName] = { funcs : [] }
      }
      this.actions[hookName].funcs.push({ func });
    }
}

window.mwm = new MapsterPublic();
