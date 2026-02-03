const input2 = document.querySelector('#shapeFile');

const intersecoesCollection = {
  type: "FeatureCollection",
  features: []
};

// Carregar shapefile a ser cortado/intersectado
input2.addEventListener('change', function () {

    map.eachLayer(function (layer) {
      map.removeLayer(layer);
    });

      L.geoJson(imovelReferencia, {}).addTo(map);
    // adicionar mapa e camadas iniciais

    map.addLayer(basemap);


  intersecoesCollection.features = [];

  const file = input2.files[0];
  if (!file) return;

  // Verifica se já temos a geometria de referência
  if (!imovelReferencia) {
    alert('Primeiro carregue o shapefile de referência (imóvel) no campo superior.');
    input2.value = '';
    return;
  }

  const fr = new FileReader();
  fr.onload = receiveBinary;
  fr.readAsArrayBuffer(file);

  function receiveBinary() {
    const result = fr.result;
    const shpfile = new L.Shapefile(result, { encoding: 'utf-8' });

    shpfile.on('data:loaded', function () {
      let geojson = shpfile.toGeoJSON();

      // Agora usamos imovelReferencia em vez de buscar no servidor
      const imov = imovelReferencia;

      geojson.features.forEach(f => {
        if (f.geometry && imov.geometry) {
          try {
            let resultado = null;

            // SE FOR PONTO → usa booleanWithin
            if (f.geometry.type === "Point" || f.geometry.type === "MultiPoint") {
              const estaDentro = turf.booleanWithin(f, imov);
              if (estaDentro) {
                resultado = f;
              }
            } 
            // SE FOR POLÍGONO OU LINHA → usa intersect
            else {
              resultado = turf.intersect(turf.featureCollection([f, imov]));
            }

            if (resultado) {
              console.log(resultado);
              resultado.properties = { ...f.properties };
              intersecoesCollection.features.push(resultado);

              console.log(intersecoesCollection);

              // Adiciona ao mapa
              L.geoJson(resultado, {
                style: { weight: 4, color: 'blue', fillColor: 'blue', fillOpacity: 0.4 },
                pointToLayer: (feature, latlng) => {
                  return L.circleMarker(latlng, {
                    radius: 8,
                    color: '#ff0000',
                    fillColor: '#ff6666',
                    fillOpacity: 0.9
                  });
                }
              }).addTo(map);
            }
          } catch (e) {
            console.warn("Erro ao calcular interseção:", e.message);
          }
        }
      });

      // ← Adicione esta linha aqui:
      atualizarEstadoBotaoExportacao();

      // Aqui você pode fazer algo com intersecoesCollection
      // ex: enviar para servidor, exibir tabela, etc.

      // Verifica se já temos a geometria de referência
      if (intersecoesCollection.features.length == 0) {
        alert('O shapefile carregado não possui interseção.');
        input2.value = '';
        return;
      }

      console.log('Interseções encontradas:', intersecoesCollection);

      // Limpa input
      input2.value = '';
    });

    shpfile.on('data:error', function (err) {
      console.error('Erro ao carregar shapefile:', err);
      alert('Erro ao carregar o shapefile.');
    });
  }
});