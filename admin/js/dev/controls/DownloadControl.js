
class DownloadControl {

  constructor(options, locations, lines, polygons) {
    this.interact_with_filters = options.interact_with_filters;
    this.notify_on_download = options.notify_on_download;
    this.features = locations.concat(lines.concat(polygons));
  }

  addListeners() {
    jQuery(document).on('click', '.mapster-data-download', () => {
      let downloadableFeatures = this.processFeatures();
      if(downloadableFeatures.length > 0) {
        this.downloadCSV(downloadableFeatures);
      } else {
        alert("No features selected for download.")
      }
    });
  }

  processFeatures(features) {
    let csvArray = [];
    this.features.forEach(feature => {
      if(this.interact_with_filters) {
        if(window.mapster_categories_hidden_features) {
          if(window.mapster_categories_hidden_features.indexOf(feature.id) > -1) {
            return;
          }
        }
      }
      let thisFeature = feature.data['location'] ? feature.data['location'] : feature.data['line'] ? feature.data['line'] : feature.data['polygon'] ? feature.data['polygon'] : null;
      let csvObject = {}
      csvObject['title'] = feature.title;
      csvObject['permalink'] = feature.permalink;
      csvObject['categories'] = feature.categories.map(category => category.name).join(',');
      for(let property in feature.data.additional_details) {
        if(Array.isArray(feature.data.additional_details[property])) {
          csvObject[property] = feature.data.additional_details[property].join(',');
        } else {
          csvObject[property] = feature.data.additional_details[property];
        }
      }
      csvObject['geography'] = thisFeature;
      csvArray.push(csvObject);
    })
    return csvArray;
  }

  downloadCSV(csvArray) {
    const replacer = (key, value) => value === null ? '' : value;
    const header = Object.keys(csvArray[0]);
    let csv = csvArray.map(row => header.map(fieldName => JSON.stringify(row[fieldName], replacer)).join(','));
    csv.unshift(header.join(','));
    csv = csv.join('\r\n');

    var downloadLink = document.createElement("a");
    var blob = new Blob(["\ufeff", csv]);
    var url = URL.createObjectURL(blob);
    downloadLink.href = url;
    downloadLink.download = "map-data-download.csv";  //Name the file here
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);

    if(this.notify_on_download) {
      let activeFilters = []
      jQuery('.mapster-category-control input').each(function() {
        if(jQuery(this).is(':checked')) {
          activeFilters.push(jQuery(this).closest('li').text().trim())
        }
      });
      fetch(`${window.params.rest_url}mapster-wp-maps/send-email`, {
        method : "POST",
        body : JSON.stringify({
          users : this.notify_on_download,
          active_filters : activeFilters
        })
      });
    }
  }

  onAdd(map) {
    this.map = map;
    var classToAdd = '';
    this.storedBounds = this.map.getBounds();
    this._container = document.createElement('div');
    if(window.params.public) {
      this._container.className = `mapboxgl-ctrl mapster-download-control`;
      this._container.innerHTML = `
        <div class="mapster-download-control-content">
          <button class="mapster-data-download">Download Data</button>
        </div>
      `;
      this.addListeners();
    }
    return this._container;
  }

  onRemove() {
    this._container.parentNode.removeChild(this._container);
    this._map = undefined;
  }

}
