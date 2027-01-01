// Shared street map for every Leaflet map in the app.
// Open-source vector map: OpenFreeMap tiles, OpenStreetMap data, no API key.
// Copied from CS252-Dalat/firstsite, where build_map_style.py generates the style.
// It labels Hoàng Sa and Trường Sa as Việt Nam. Do not replace it with ready-made image
// tiles such as tile.openstreetmap.org: their labels cannot be corrected.
(function () {
    const STYLE_URL = new URL('../map/vietnam-style.json', document.currentScript.src).href;
    const ATTRIBUTION = '<a href="https://openfreemap.org">OpenFreeMap</a> ' +
        '&copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> ' +
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

    function createSatelliteLayer() {
        return L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            attribution: '© Esri',
            maxZoom: 19
        });
    }

    function createStreetLayer() {
        const hasWebGL = !!document.createElement('canvas').getContext('webgl2');
        if (!hasWebGL || !window.maplibregl || !L.maplibreGL) {
            // Satellite images carry no place labels, so they are a safe fallback.
            console.warn('Vector map unavailable, using satellite images instead');
            return createSatelliteLayer();
        }
        return L.maplibreGL({ style: STYLE_URL, attribution: ATTRIBUTION });
    }

    window.JournifyMap = { createStreetLayer, createSatelliteLayer };
})();
