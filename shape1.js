// Variável global para armazenar a geometria de referência (imóvel)
let imovelReferencia = null;

const input1 = document.querySelector('#shapeFile1');

// Carregar shapefile de referência
input1.addEventListener('change', function () {

  // limpa mapa
  map.eachLayer(function (layer) {
      map.removeLayer(layer);
  });

  map.addLayer(basemap);

  const file = input1.files[0];
  if (!file) return;

  const fr = new FileReader();
  fr.onload = receiveBinary;
  fr.readAsArrayBuffer(file);

  function receiveBinary() {

    const result = fr.result;

    const shpfile = new L.Shapefile(result, {
      encoding: 'utf-8'
    });

    shpfile.on('data:loaded', function () {

      const geojson = shpfile.toGeoJSON();

      // ==============================
      // 🔒 VALIDAÇÕES NOVAS
      // ==============================

      if (!geojson.features || geojson.features.length === 0) {
        alert('Nenhuma feição encontrada no shapefile.');
        limpar();
        return;
      }

      // apenas 1 feature
      if (geojson.features.length !== 1) {
        alert('O shapefile deve conter APENAS 1 polígono.');
        limpar();
        return;
      }

      const feature = geojson.features[0];

      // aceitar somente Polygon
      if (feature.geometry.type !== 'Polygon') {
        alert('Somente POLÍGONO simples é permitido. Multipolygon ou outros tipos não são aceitos.');
        limpar();
        return;
      }

      // ==============================
      // ✔ passou nas validações
      // ==============================

      imovelReferencia = feature;

      console.log('Polígono válido carregado com sucesso');

      map.addLayer(shpfile);
      map.fitBounds(shpfile.getBounds());

      input1.value = '';
    });

    shpfile.on('data:error', function (err) {
      console.error(err);
      alert('Erro ao carregar o shapefile.');
    });
  }
});


function limpar() {

    console.log('Teste');

    map.eachLayer(function (layer) {
        map.removeLayer(layer);
    });

    imovelReferencia = null;
    intersecoesCollection.features = [];

    // adicionar mapa e camadas iniciais

    map.addLayer(basemap);
    map.setView([latit, long], zm);

    input1.value = '';
    input2.value = '';

    // ← Importante: desabilitar novamente
    atualizarEstadoBotaoExportacao();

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

function atualizarEstadoBotaoExportacao() {
    const botao = document.getElementById('btnExportar');
    if (!botao) return; // segurança caso o elemento não exista ainda

    const temIntersecoes = intersecoesCollection && 
                          intersecoesCollection.features && 
                          intersecoesCollection.features.length > 0;

    botao.disabled = !temIntersecoes;
    
    // Opcional: mudar aparência para deixar mais claro
    if (temIntersecoes) {
        botao.style.opacity = '1';
        botao.style.cursor = 'pointer';
    } else {
        botao.style.opacity = '0.6';
        botao.style.cursor = 'not-allowed';
    }
}


function exportarIntersecoes() {
    const select = document.getElementById('formatoExportacao');
    const formato = select?.value;

    if (!formato) {
        alert("Selecione o formato de exportação.");
        return;
    }

    if (intersecoesCollection.features.length === 0) {
        alert("Nenhuma interseção para exportar.");
        return;
    }

    gerarJson(intersecoesCollection, formato);
}