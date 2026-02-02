var basemap = L.tileLayer('http://{s}.tile.osm.org/{z}/{x}/{y}.png', {});

if(window.screen.width > "500"){

  var latit = 1.80054;
  var long = -61.4714;
  var zm = 6;
  var map = L.map(document.getElementById('map'), {
    center: [latit, long],
    zoom: zm,
    preferCanvas: true,
    layers: [basemap]
  });

}else{

  var latit = -0.50;
  var long = -61.4714;
  var zm = 6;
  var map = L.map(document.getElementById('map'), {
    center: [latit, long],
    zoom: zm,
    preferCanvas: true,
    layers: [basemap]
  });

}