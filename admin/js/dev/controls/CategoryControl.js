class CategoryControl {

  constructor(options, markers, locations, lines, polygons, map_provider, circle_clustering, label_icon_clustering, marker_clustering) {
    this.displayMode = options.category_display;
    this.checkboxMode = options.checkbox_display;
    this.initialVisibility = options.initial_visibility;
    this.preSelectedCategories = options.pre_selected_categories;
    this.independentChildren = options.independent_children;
    this.functionality = options.functionality;
    this.additional_filters = options.additional_filters;
    this.markers = markers;
    this.map_provider = map_provider;
    this.circle_clustering = circle_clustering;
    this.label_icon_clustering = label_icon_clustering;
    this.marker_clustering = marker_clustering;
    this.features = locations.concat(lines.concat(polygons));
    this.locations = locations;
    this.lines = lines;
    this.polygons = polygons;
  }

  setMarkers(markers) {
    this.markers = markers;
  }

  organizeCategories() {
    var categoriesList = [];
    this.features.forEach(feature => {
      feature.categories.forEach(category => {
        var categoryIndex = categoriesList.findIndex(thisCat => thisCat.id === category.id);
        if(categoryIndex === -1) {
          categoriesList.push(category);
        }
      })
    })
    return categoriesList;
  }

  returnHTML() {
    var html = `
      <div>
        ${this.returnCategoryHTML(this.organizeCategories())}
      </div>
    `;
    return html;
  }

  returnCategoryHTML(categoryList) {
    var html = '<ul>';
    var parents = categoryList.filter(category => category.parent === 0);
    parents.forEach((parent, i) => {
      html += this.returnInputHTML(parent);
      html += this.returnChildrenHTML(parent, categoryList);
    })
    html += '</ul>'
    return html;
  }

  returnChildrenHTML(parent, categoryList) {
    var html = '<ul>';
    var children = categoryList.filter(category => category.parent === parent.id);
    children.forEach(child => {
      html += this.returnInputHTML(child);
      html += this.returnChildrenHTML(child, categoryList);
    })
    html += '</ul>'
    return html;
  }

  returnInputHTML(term) {
    var checked = true;
    if(!this.initialVisibility && this.preSelectedCategories && this.preSelectedCategories.indexOf(term.id) === -1) {
      checked = false;
    }
    return `
      <li>
        ${this.checkboxMode === 'checkbox' ? `
          <input class="mapster-cat-toggle" data-term="${term.id}" data-parent="${term.parent}" ${checked ? 'checked="checked"' : ''} type="checkbox" />
        ` : `
        <label class="mapster-switch">
          <input class="mapster-cat-toggle" data-term="${term.id}" data-parent="${term.parent}" ${checked ? 'checked="checked"' : ''} type="checkbox" />
          <span class="mapster-slider mapster-round"></span>
        </label>
        `}
        ${this.displayMode === 'colors' ? `<div class="mapster-color-swatch" style="background-color: ${term.color};"></div>` : ''}
        ${term.name}
      </li>
    `;
  }

  setToggles(clickedToggle) {
    var term = jQuery(clickedToggle).data('term');
    var parent = jQuery(clickedToggle).data('parent');
    var active = jQuery(clickedToggle).is(':checked');
    // Won't work for categories nested 2 levels deep
    if(!this.independentChildren) {
      if(parent === 0) {
        if(active) {
          jQuery(`.mapster-cat-toggle[data-parent="${term}"]`).prop('checked', true);
        } else {
          jQuery(`.mapster-cat-toggle[data-parent="${term}"]`).prop('checked', false);
        }
      } else {
        if(active) {
          jQuery(`.mapster-cat-toggle[data-term="${parent}"]`).prop('checked', true);
        } else {
          var that = this;
          // If all sub-checkboxes are unchecked
          var allUnchecked = true;
          jQuery(`.mapster-cat-toggle[data-parent="${parent}"]`).each(function() {
            if(jQuery(this).is(':checked')) {
              allUnchecked = false;
            }
          })
          if(allUnchecked) {
            jQuery(`.mapster-cat-toggle[data-term="${parent}"]`).prop('checked', false);
          }
        }
      }
    }
  }

  returnIDsToHideFeatures(inactiveToggles) {
    let idsToHide = [];
    this.features.forEach(feature => {
      if(feature.categories.length > 0) {
        if(this.functionality === 'exclusive') {
          var hasInactiveCategory = feature.categories.find(category => inactiveToggles.indexOf(category.id) > -1)
          if(hasInactiveCategory) {
            idsToHide.push(feature.id);
          }
        } else if(this.functionality === 'inclusive') {
          var hasAllInactiveCategories = true;
          feature.categories.forEach(category => {
            if(inactiveToggles.indexOf(category.id) === -1) {
              hasAllInactiveCategories = false;
            }
          })

          if(hasAllInactiveCategories) {
            idsToHide.push(feature.id);
          }
        }
      }
    })
    return idsToHide;
  }

  adjustMarkers(inactiveToggles) {
    this.markers.forEach(marker => {
      if(marker.mapsterProperties.categories.length > 0) {
        if(this.functionality === 'exclusive') {
          var hasInactiveCategory = marker.mapsterProperties.categories.find(category => inactiveToggles.indexOf(category.id) > -1)
          if(hasInactiveCategory) {
            marker.remove();
          } else {
            marker.addTo(this.map);
          }
        } else if(this.functionality === 'inclusive') {
          var hasAllInactiveCategories = true;
          if(marker.mapsterProperties.categories.length > 0) {
            marker.mapsterProperties.categories.forEach(category => {
              if(inactiveToggles.indexOf(category.id) === -1) {
                hasAllInactiveCategories = false;
              }
            })
            if(hasAllInactiveCategories) {
              marker.remove();
            } else {
              marker.addTo(this.map);
            }
          }
        }
      }
    })
  }

  changeLayerVisibility() {
    var that = this;
    var inactiveToggles = [];
    jQuery('.mapster-cat-toggle').each(function() {
      if(!jQuery(this).is(':checked')) {
        inactiveToggles.push(jQuery(this).data('term'))
      }
    })
    var idsToHide = this.returnIDsToHideFeatures(inactiveToggles);
    if(that.map.getLayer('symbol')) {
      let hasClusters = that.map.getLayer('symbol-clusters');
      if(hasClusters) {
        const helpers = new MapsterHelpers();
        helpers.setClustering(that.map, that.map_provider, that.circle_clustering, that.label_icon_clustering, that.marker_clustering, that.markers, that.locations, that.lines, that.polygons, idsToHide)
      }
      that.map.setLayoutProperty(`symbol`, 'text-size', ['case',
        ['in', ['get', 'post_id'], ["literal", idsToHide]], 0,
        ['==', false, ['get', 'label_label_on']], 0,
        ['has', 'label_text_properties_text-size'], ["to-number", ['get', 'label_text_properties_text-size']], 16]
      );
      that.map.setLayoutProperty(`symbol`, 'icon-size', ['case',
        ['in', ['get', 'post_id'], ["literal", idsToHide]], 0,
        ['==', false, ['get', 'icon_icon_on']], 0,
        ['has', 'icon_icon_properties_icon-size'], ["/", ["to-number", ['get', 'icon_icon_properties_icon-size']], 100], 1]
      );
    }
    if(that.map.getLayer('circle')) {
      that.map.setPaintProperty(`circle`, 'circle-radius', ['case',
        ['in', ['get', 'post_id'], ["literal", idsToHide]], 0,
        ['has', 'circle_radius'], ["to-number", ['get', 'circle_radius']], 0]
      );
    }
    if(that.map.getLayer('line')) {
      that.map.setPaintProperty(`line`, 'line-width', ['case',
        ['in', ['get', 'post_id'], ["literal", idsToHide]], 0,
        ['has', 'width'], ["to-number", ['get', 'width']], 2]
      );
    }
    if(that.map.getLayer('fill')) {
      that.map.setPaintProperty(`fill`, 'fill-opacity', ['case',
        ['in', ['get', 'post_id'], ["literal", idsToHide]], 0,
        ['has', 'opacity'], ["/", ["to-number", ['get', 'opacity']], 100], 1]
      );
    }
    this.adjustMarkers(inactiveToggles);
  }

  addListeners() {
    var that = this;
    jQuery(document).on('change', '.mapster-cat-toggle', function() {
      that.setToggles(this);
      that.changeLayerVisibility();
    });
  }

  onAdd(map) {
    this.map = map;
    this._container = document.createElement('div');
    this._container.className = 'mapboxgl-ctrl mapster-category-control';
    this._container.innerHTML = this.returnHTML();
    if(!this.initialVisibility) {
      setTimeout(() => {
        this.changeLayerVisibility();
      }, 10)
    }
    this.addListeners();
    return this._container;
  }

  onRemove() {
    this._container.parentNode.removeChild(this._container);
    this.map = undefined;
  }
}


/* <fs_premium_only> */
CategoryControl.prototype.returnHTMLSaved = CategoryControl.prototype.returnHTML;
CategoryControl.prototype.returnHTML = function() {
  if(window.params.activated == '1') {
    var html = `
      <div>
        ${this.returnCategoryHTML(this.organizeCategories())}
        ${this.returnPropertyHTML(this.organizeProperties())}
      </div>
    `;
    return html;
  } else {
    return this.returnHTMLSaved();
  }
}

CategoryControl.prototype.adjustMarkersSaved = CategoryControl.prototype.adjustMarkers;
CategoryControl.prototype.adjustMarkers = function(inactiveToggles) {
  if(window.params.activated == '1') {
    this.markers.forEach(marker => {
      let feature = marker.mapsterProperties;
      if(feature.categories.length > 0 || this.additional_filters) {
        if(this.functionality === 'exclusive') {
          var hasInactiveCategory = feature.categories.find(category => inactiveToggles.indexOf(category.id) > -1)
          if(hasInactiveCategory) {
            marker.remove();
          } else {
            marker.addTo(that.map);
          }
          if(inactiveToggles.filter(toggler => typeof toggler === 'string').length > 0) {
            let propertyToggles = inactiveToggles.filter(toggler => typeof toggler === 'string');
            propertyToggles.forEach(toggler => {
              let toggleData = toggler.split(':').map(item => item.trim());
              if(feature.data.additional_details[toggleData[0]] && feature.data.additional_details[toggleData[0]].indexOf(toggleData[1]) > -1) {
                marker.remove();
              } else {
                marker.addTo(this.map);
              }
            })
          }
        } else if(this.functionality === 'inclusive') {
          var hasAllInactiveCategories = true;
          feature.categories.forEach(category => {
            if(inactiveToggles.indexOf(category.id) === -1) {
              hasAllInactiveCategories = false;
            }
          })

          var hasAllInactiveProperties = true;
          if(this.additional_filters) {
            // I need to check if every one of the properties on the feature,
            const allExistingFilters = this.additional_filters.split("\n").map(filter => filter.split(':')[0].trim());
            for(let property in feature.data.additional_details) {
              // which are part of the filtered properties,
              let anyFilterNotMatching = false;
              if(allExistingFilters.indexOf(property) > -1) {
                // are turned off (meaning the value exists in the inactive filter for that property)
                const propertyTogglesInactive = inactiveToggles.filter(toggler => typeof toggler === 'string').map(filter => filter.split(':').map(item => item.trim()));
                const valuesOnly = propertyTogglesInactive.filter(item => item[0] === property).map(item => item[1]);
                if(Array.isArray(feature.data.additional_details[property])) {
                  let hasAll = true;
                  feature.data.additional_details[property].forEach(item => {
                    if(valuesOnly.indexOf(item) === -1) {
                      hasAll = false;
                    }
                  })
                  if(!hasAll) {
                    hasAllInactiveProperties = false;
                  }
                } else {
                  if(valuesOnly.indexOf(feature.data.additional_details[property]) === -1) {
                    hasAllInactiveProperties = false;
                  }
                }
              }
            }
          }

          if(hasAllInactiveCategories && hasAllInactiveProperties) {
            marker.remove();
          } else {
            marker.addTo(this.map);
          }
        }
      }
    })
  } else {
    return this.adjustMarkersSaved(inactiveToggles);
  }
}

CategoryControl.prototype.returnIDsToHideFeaturesSaved = CategoryControl.prototype.returnIDsToHideFeatures;
CategoryControl.prototype.returnIDsToHideFeatures = function(inactiveToggles) {
  if(window.params.activated == '1') {
    let idsToHide = [];
    this.features.forEach(feature => {
      if(feature.categories.length > 0 || this.additional_filters) {
        if(this.functionality === 'exclusive') {
          var hasInactiveCategory = feature.categories.find(category => inactiveToggles.indexOf(category.id) > -1)
          if(hasInactiveCategory) {
            idsToHide.push(feature.id);
          }
          if(inactiveToggles.filter(toggler => typeof toggler === 'string').length > 0) {
            let propertyToggles = inactiveToggles.filter(toggler => typeof toggler === 'string');
            propertyToggles.forEach(toggler => {
              let toggleData = toggler.split(':').map(item => item.trim());
              if(feature.data.additional_details[toggleData[0]] && feature.data.additional_details[toggleData[0]].indexOf(toggleData[1]) > -1) {
                idsToHide.push(feature.id);
              }
            })
          }
        } else if(this.functionality === 'inclusive') {
          var hasAllInactiveCategories = true;
          feature.categories.forEach(category => {
            if(inactiveToggles.indexOf(category.id) === -1) {
              hasAllInactiveCategories = false;
            }
          })

          var hasAllInactiveProperties = true;
          if(this.additional_filters) {
            // I need to check if every one of the properties on the feature,
            const allExistingFilters = this.additional_filters.split("\n").map(filter => filter.split(':')[0].trim());
            for(let property in feature.data.additional_details) {
              // which are part of the filtered properties,
              let anyFilterNotMatching = false;
              if(allExistingFilters.indexOf(property) > -1) {
                // are turned off (meaning the value exists in the inactive filter for that property)
                const propertyTogglesInactive = inactiveToggles.filter(toggler => typeof toggler === 'string').map(filter => filter.split(':').map(item => item.trim()));
                const valuesOnly = propertyTogglesInactive.filter(item => item[0] === property).map(item => item[1]);
                if(Array.isArray(feature.data.additional_details[property])) {
                  let hasAll = true;
                  feature.data.additional_details[property].forEach(item => {
                    if(valuesOnly.indexOf(item) === -1) {
                      hasAll = false;
                    }
                  })
                  if(!hasAll) {
                    hasAllInactiveProperties = false;
                  }
                } else {
                  if(valuesOnly.indexOf(feature.data.additional_details[property]) === -1) {
                    hasAllInactiveProperties = false;
                  }
                }
              }
            }
          }

          if(hasAllInactiveCategories && hasAllInactiveProperties) {
            idsToHide.push(feature.id);
          }
        }
      }
    })
    window.mapster_categories_inactive_toggles = inactiveToggles;
    window.mapster_categories_hidden_features = idsToHide;
    return idsToHide;
  } else {
    return this.returnIDsToHideFeaturesSaved(inactiveToggles)
  }
}

CategoryControl.prototype.returnPropertyHTMLSaved = CategoryControl.prototype.returnPropertyHTML;
CategoryControl.prototype.returnPropertyHTML = function(propertyList) {
  if(window.params.activated == '1') {
    var html = '<ul>';
    if(this.additional_filters) {
      const splitFilters = this.additional_filters.split("\n").map(filter => filter.split(':').map(item => item.trim()));
      splitFilters.forEach(filter => {
        html += `<h3>${filter[1]}</h3>`;
        propertyList[filter[0]].forEach(value => {
          html += this.returnPropertyInputHTML(filter[0], value);
        })
      })
      html += '</ul>';
    }
    return html;
  } else {
    return this.returnPropertyHTMLSaved(propertyList)
  }
}

CategoryControl.prototype.returnPropertyInputHTMLSaved = CategoryControl.prototype.returnPropertyInputHTML;
CategoryControl.prototype.returnPropertyInputHTML = function(property, value) {
  if(window.params.activated == '1') {
    var checked = true;
    if(!this.initialVisibility) {
      checked = false;
    }
    return `
      <li>
        ${this.checkboxMode === 'checkbox' ? `
          <input class="mapster-cat-toggle" data-term="${property} : ${value}" ${checked ? 'checked="checked"' : ''} type="checkbox" />
        ` : `
        <label class="mapster-switch">
          <input class="mapster-cat-toggle" data-term="${property} : ${value}" ${checked ? 'checked="checked"' : ''} type="checkbox" />
          <span class="mapster-slider mapster-round"></span>
        </label>
        `}
        ${value}
      </li>
    `;
  } else {
    return this.returnPropertyInputHTMLSaved(property, value)
  }
}

CategoryControl.prototype.organizePropertiesSaved = CategoryControl.prototype.organizeProperties;
CategoryControl.prototype.organizeProperties = function() {
  if(window.params.activated == '1') {
    var propertiesValuesList = {};
    this.features.forEach(feature => {
      for(var property in feature.data.additional_details) {
        if(propertiesValuesList[property]) {
          if(Array.isArray(feature.data.additional_details[property])) {
            feature.data.additional_details[property].forEach(val => {
              if(propertiesValuesList[property].indexOf(val) === -1) {
                propertiesValuesList[property].push(val);
              }
            })
          } else {
            if(propertiesValuesList[property].indexOf(feature.data.additional_details[property]) === -1) {
              propertiesValuesList[property].push(feature.data.additional_details[property]);
            }
          }
        } else {
          if(Array.isArray(feature.data.additional_details[property])) {
            propertiesValuesList[property] = feature.data.additional_details[property];
          } else {
            propertiesValuesList[property] = [ feature.data.additional_details[property] ];
          }
        }
      }
    })
    return propertiesValuesList;
  } else {
    return this.organizePropertiesSaved()
  }
}
/* </fs_premium_only> */
