// ===============================
// VARIÁVEIS GLOBAIS
// ===============================
var geojsonLayer, kmlLayer, shapefileLayer;

document
    .getElementById('uploadFile')
    .addEventListener('change', handleFileUpload);


// ===============================
// 🔥 CARREGA PROJEÇÃO DINAMICAMENTE (qualquer EPSG do mundo)
// ===============================
async function loadProjDefinition(epsg) {

    // já existe
    if (proj4.defs(epsg)) return;

    try {
        const code = epsg.replace('EPSG:', '');

        const res = await fetch(`https://epsg.io/${code}.proj4`);
        if (!res.ok) throw new Error();

        const text = await res.text();

        proj4.defs(epsg, text.trim());

        console.log('CRS carregado:', epsg);

    } catch {
        console.warn('EPSG não encontrado. Usando 4326:', epsg);
        epsg = 'EPSG:4326';
    }
}


// ===============================
// 🔥 DETECTA CRS DO GEOJSON
// ===============================
async function detectAndPrepareCRS(geojson) {

    let epsg = 'EPSG:4326'; // padrão RFC 7946

    if (geojson.crs?.properties?.name) {
        epsg = geojson.crs.properties.name;
    }

    await loadProjDefinition(epsg);

    return epsg;
}


// ===============================
// UPLOAD PRINCIPAL
// ===============================
async function handleFileUpload(event) {

    var file = event.target.files[0];
    if (!file) return;

    var reader = new FileReader();
    var fileName = file.name.toLowerCase();
    var layerName = removeFileExtension(file.name);


    // ===============================
    // GEOJSON / JSON
    // ===============================
    if (fileName.endsWith('.json') || fileName.endsWith('.geojson')) {

        reader.onload = async function (e) {

            try {

                let geojsonData = JSON.parse(e.target.result);

                // garante FeatureCollection
                if (geojsonData.type === "Feature") {
                    geojsonData = {
                        type: "FeatureCollection",
                        features: [geojsonData]
                    };
                }

                const epsg = await detectAndPrepareCRS(geojsonData);

                const markers = L.markerClusterGroup();

                geojsonLayer = L.Proj.geoJson(geojsonData, {
                    weight: 2,

                    pointToLayer: function (feature, latlng) {
                        return L.circleMarker(latlng, {
                            radius: 6,
                            color: "#3388ff",
                            weight: 2,
                            fillColor: "#3388ff"
                        });
                    },

                    onEachFeature: function (feature, layer) {
                        if (feature.properties) {
                            layer.bindPopup(
                                Object.entries(feature.properties)
                                    .map(([k, v]) => `${k}: ${v}`)
                                    .join("<br />")
                            );
                        }
                    }
                });

                const type = geojsonData.features[0].geometry.type;

                if (type === 'Point' || type === 'MultiPoint') {
                    markers.addLayer(geojsonLayer);
                    markers.addTo(map);
                } else {
                    geojsonLayer.addTo(map);
                }

                map.fitBounds(geojsonLayer.getBounds());

            } catch (err) {
                console.error('Erro GeoJSON:', err);
            }
        };

        reader.readAsText(file);
    }


    // ===============================
    // KML
    // ===============================
    else if (fileName.endsWith('.kml')) {

        reader.onload = function (e) {
            loadKML(e.target.result, layerName);
        };

        reader.readAsText(file);
    }


    // ===============================
    // SHAPEFILE ZIP
    // ===============================
    else if (fileName.endsWith('.zip')) {

        reader.onload = async function (e) {

            const zipData = e.target.result;

            try {

                const geojsons = await shp.parseZip(zipData);

                if (geojsons.type === "FeatureCollection") {

                    const layer = createLayerFromGeoJSON(geojsons);
                    map.fitBounds(layer.getBounds());

                } else {

                    Object.values(geojsons).forEach(g => {
                        const layer = createLayerFromGeoJSON(g);
                        map.fitBounds(layer.getBounds());
                    });
                }

            } catch (err) {
                console.error('Erro SHP:', err);
            }
        };

        reader.readAsArrayBuffer(file);
    }


    else {
        console.log('Tipo de arquivo não suportado:', fileName);
    }

    event.target.value = '';
}


// ===============================
// CRIA CAMADA GEOJSON (SHP/KML)
// ===============================
function createLayerFromGeoJSON(geojsonData) {

    var markerCluster = L.markerClusterGroup();

    var layer = L.geoJSON(geojsonData, {

        weight: 2,

        pointToLayer: function (feature, latlng) {
            return L.circleMarker(latlng, {
                radius: 6,
                color: "#3388ff",
                weight: 2,
                fillColor: "#3388ff"
            });
        },

        onEachFeature: function (feature, lyr) {
            if (feature.properties) {
                lyr.bindPopup(
                    Object.entries(feature.properties)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join("<br />")
                );
            }
        }
    });

    const type = geojsonData.features[0].geometry.type;

    if (type === 'Point' || type === 'MultiPoint') {
        markerCluster.addLayer(layer);
        return markerCluster.addTo(map);
    }

    return layer.addTo(map);
}


// ===============================
// KML → GEOJSON
// ===============================
function loadKML(content) {

    const parser = new DOMParser();
    const kmlDom = parser.parseFromString(content, 'text/xml');

    const geojsonData = toGeoJSON.kml(kmlDom);

    if (!geojsonData.features.length) return;

    const layer = createLayerFromGeoJSON(geojsonData);

    map.fitBounds(layer.getBounds());
}


// ===============================
// AUX
// ===============================
function removeFileExtension(filename) {
    return filename.replace(/\.[^/.]+$/, "");
}


function limpar() {

    map.eachLayer(function (layer) {
        map.removeLayer(layer);
    });

    // adicionar mapa e camadas iniciais

    map.addLayer(basemap);
    map.setView([latit, long], zm);

}


function gerarJson(teste, value) {
    if (value === 'geojson') {
        let texto = JSON.stringify(teste, null, 2);
        let titulo = "Geojson";
        let blob = new Blob([texto], { type: "application/json;charset=utf-8" });
        saveAs(blob, `${titulo}.json`);

    } else if (value === 'kml') {
        const kml = tokml(teste);
        const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
        saveAs(blob, 'Kml.kml');

    } else if (value === 'excel') {
        const dados = teste.features.map(f => ({ ...f.properties }));
        const ws = XLSX.utils.json_to_sheet(dados);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Camada");
        XLSX.writeFile(wb, "Camada.xlsx");

    } else {
        const options = {
            folder: 'shapefiles',
            filename: "ShapeFile",
            outputType: 'blob',
            compression: 'DEFLATE',
            types: {
                point: 'points',
                polygon: 'polygons',
                line: 'lines'
            }
        };

        const geojson = teste.type === "FeatureCollection"
            ? teste
            : { type: "FeatureCollection", features: [teste] };

        const corrigido = corrigirGeojsonParaShp(geojson);

        shpwrite.zip(corrigido, options).then(function(content) {
            saveAs(content, 'ShapeFile.zip');
        }).catch(function(err) {
            console.error('Erro ao gerar o shapefile:', err);
        });
    }
}


function corrigirGeojsonParaShp(geojson) {
  geojson.features.forEach(f => {
    if (f.geometry.type === "LineString") {
      f.geometry = {
        type: "MultiLineString",
        coordinates: [f.geometry.coordinates] // coloca mais um nível
      };
    }
    if (f.geometry.type === "Polygon") {
      f.geometry = {
        type: "MultiPolygon",
        coordinates: [f.geometry.coordinates] // idem
      };
    }
  });
  return geojson;
}