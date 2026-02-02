<!DOCTYPE html>
<html lang="pt-br">

    <script src="https://ajax.googleapis.com/ajax/libs/jquery/3.6.0/jquery.min.js"></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery.mask/1.14.10/jquery.mask.js"></script>

    <script src="https://code.jquery.com/jquery-3.6.4.min.js"></script>

    <link rel="stylesheet" href="./Mapa/leaflet/leaflet.css" />  
    <script src="./Mapa/leaflet/leaflet.js"></script>


    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.1/jquery.min.js"></script>
    

    <script src="https://npmcdn.com/@turf/turf/turf.min.js"></script>

    <!-- ShapeFile -->

    <script src="./Mapa/leaflet/leaflet.shpfile.js"></script>
    <script src="./Mapa/leaflet/shp.js"></script>

    <script type="text/javascript" src="./Mapa/leaflet/FileSaver.min.js"></script>

    <script src="https://cdn.jsdelivr.net/npm/shp-write@1.0.6"></script>

    <!-- MapBox toKML  -->

    <script src="./Mapa/leaflet/tokml.js"></script>


    <!-- Leaflet shp-write -->

    <script src="https://unpkg.com/@mapbox/shp-write@0.4.3/shpwrite.js"></script>

    <!-- <link rel="stylesheet" href="./Mapa/leaflet/L.Control.Layers.Tree.css" crossorigin=""/>
    <script src="./Mapa/leaflet/L.Control.Layers.Tree.js"></script>

    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet.draw/1.0.4/leaflet.draw.css"/>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet.draw/1.0.4/leaflet.draw.js"></script> -->

    <!-- Leaflet PM -->
    <!-- <link rel="stylesheet" href="https://unpkg.com/leaflet.pm@latest/dist/leaflet.pm.css" />
    <script src="https://unpkg.com/leaflet.pm@latest/dist/leaflet.pm.min.js"></script> -->
    
    <style>
        div#map {
        position: relative;
        width: 100%; 
        height: 100%;
    }
    </style>

<body>


            <div style="width: 85%; height: 600px; margin: 0 auto;">
                <div id="map"></div>
            </div>


            <div class="row mb-3">
                <label class="col-sm-2 col-form-label"><b>Adicionar ShapeFile</b></label>
                <div class="col-sm-7">
                    <input type="file" id="shapeFile1" class="form-control" accept=".zip" />
                </div>
            </div>


            <div class="row mb-3">
                <label class="col-sm-2 col-form-label"><b>Adicionar ShapeFile</b></label>
                <div class="col-sm-7">
                    <input type="file" id="shapeFile" class="form-control" accept=".zip" />
                </div>
            </div>

            <input type="button" class="btn btn-primary" onclick="limpar()" value="Limpar">

            <script src="./shape1.js"></script>
            <script src="./shape.js"></script>

            <div style="margin: 15px 0;">
                <label for="formatoExportacao"><b>Formato:</b></label>
                <select id="formatoExportacao" style="padding: 6px; margin-left: 10px;">
                    <option value="">Selecione...</option>
                    <option value="geojson">GeoJSON (.json)</option>
                    <option value="kml">KML (.kml)</option>
                    <option value="shapefile">Shapefile (.zip)</option>
                </select>

                <button 
                    type="button" 
                    id="btnExportar" 
                    class="btn btn-success" 
                    onclick="exportarIntersecoes()"
                    disabled
                    style="margin-left: 15px;"
                >
                    Baixar
                </button>
            </div>

      <script src="./Mapa/mapa.js"></script>



</body>
</html>