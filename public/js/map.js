function initMap() {
  if (!coordinates || coordinates.length !== 2) return;

  mapboxgl.accessToken = mapToken;

const map = new mapboxgl.Map({
  container: "map",
  style: "mapbox://styles/mapbox/streets-v12",
  center: coordinates,
  zoom: 7,
  interactive: window.innerWidth > 768 
});


  map.addControl(new mapboxgl.NavigationControl(), "top-right");
  map.scrollZoom.disable();

  new mapboxgl.Marker({ color: "red" })
    .setLngLat(coordinates)
    .setPopup(
      new mapboxgl.Popup({ offset: 25 })
        .setText("📍 Exact location of your hotel")
    )
    .addTo(map);
}

initMap();
