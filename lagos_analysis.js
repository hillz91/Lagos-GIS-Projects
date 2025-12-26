// ===============================================
// Lagos Urban Expansion: Clear Composites (2000-era vs Latest)
// ===============================================

// 1. Define Lagos AOI
var lagosAOI = ee.Geometry.Rectangle([3.1, 6.2, 3.9, 6.7]);
Map.centerObject(lagosAOI, 10);
Map.addLayer(lagosAOI, {color: 'red'}, 'Lagos AOI Boundary');

// 2. Scaling function for surface reflectance
function scaleLandsat(image) {
  var opticalBands = image.select('SR_B.*').multiply(0.0000275).add(-0.2);
  return image.addBands(opticalBands, null, true);
}

// 3. 2000-era composite (Landsat 5, 2000-2002 to get more data)
var landsat2000Composite = ee.ImageCollection('LANDSAT/LT05/C02/T1_L2')
    .filterDate('2000-01-01', '2002-12-31')
    .filterBounds(lagosAOI)
    .map(scaleLandsat)
    .median()  // Median reduces clouds
    .clip(lagosAOI);

// 4. Latest composite (Landsat 9, 2024-2025)
var landsatLatestComposite = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2')
    .filterDate('2024-01-01', '2025-12-31')
    .filterBounds(lagosAOI)
    .map(scaleLandsat)
    .median()
    .clip(lagosAOI);

// 5. Urban-highlight visualization (SWIR1, NIR, Red)
var urbanVis = {
  bands: ['SR_B6', 'SR_B5', 'SR_B4'],
  min: 0,
  max: 0.3,
  gamma: 1.4
};

// 6. Add layers
Map.addLayer(landsat2000Composite, urbanVis, 'Lagos ~2000 Composite (Landsat 5)', false);
Map.addLayer(landsatLatestComposite, urbanVis, 'Lagos Latest Composite (2024-2025)', true);

// 7. Legend
var legend = ui.Panel({
  style: {position: 'bottom-left'}
});
legend.add(ui.Label({
  value: 'Urban/built-up: bright cyan/white/purple | Vegetation: green | Water: dark',
  style: {color: 'white', backgroundColor: 'rgba(0,0,0,0.7)', padding: '8px'}
}));
Map.add(legend);

// Print info
print('2000-era Composite Date Range: 2000-2002');
print('Latest Composite Date Range: 2024-2025');
// Export to Google Drive (high-res TIFF)
Export.image.toDrive({
  image: landsatLatestComposite.select(['SR_B6','SR_B5','SR_B4']),
  description: 'Lagos_Latest_Urban_Composite',
  scale: 30,
  region: lagosAOI,
  maxPixels: 1e10
});

Export.image.toDrive({
  image: landsat2000Composite.select(['SR_B6','SR_B5','SR_B4']),
  description: 'Lagos_2000_Urban_Composite',
  scale: 30,
  region: lagosAOI,
  maxPixels: 1e10
});
// ===============================================
// Lagos Urban Expansion: Reliable Composites (Early 2000s vs 2024-2025)
// ===============================================

// 1. Define Lagos AOI
var lagosAOI = ee.Geometry.Rectangle([3.1, 6.2, 3.9, 6.7]);
Map.centerObject(lagosAOI, 10);
Map.addLayer(lagosAOI, {color: 'red'}, 'Lagos AOI Boundary');

// 2. Scaling function
function scaleLandsat(image) {
  var opticalBands = image.select('SR_B.*').multiply(0.0000275).add(-0.2);
  var thermal = image.select('ST_B.*').multiply(0.00341802).add(149.0); // If needed later
  return image.addBands(opticalBands, null, true).addBands(thermal, null, true);
}

// 3. Early 2000s composite (Landsat 5, wider range for more data)
var landsatEarly = ee.ImageCollection('LANDSAT/LT05/C02/T1_L2')
    .filterDate('1999-01-01', '2005-12-31')  // Wider range to ensure data
    .filterBounds(lagosAOI)
    .map(scaleLandsat)
    .median()
    .clip(lagosAOI);

// 4. Latest composite (Landsat 9)
var landsatLatest = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2')
    .filterDate('2024-01-01', '2025-12-31')
    .filterBounds(lagosAOI)
    .map(scaleLandsat)
    .median()
    .clip(lagosAOI);

// 5. Urban visualization: SWIR2, SWIR1, NIR → Urban bright white/cyan
var urbanVis = {
  bands: ['SR_B7', 'SR_B5', 'SR_B4'],
  min: 0,
  max: 0.3,
  gamma: 1.4
};

// 6. Add layers
Map.addLayer(landsatEarly, urbanVis, 'Lagos Early 2000s Composite (Landsat 5)', false);
Map.addLayer(landsatLatest, urbanVis, 'Lagos 2024-2025 Composite (Landsat 9)', true);

// 7. Legend
var legend = ui.Panel({
  style: {position: 'bottom-left'}
});
legend.add(ui.Label({
  value: 'Urban/built-up: bright white/cyan | Vegetation: dark green/red | Water: black',
  style: {color: 'white', backgroundColor: 'rgba(0,0,0,0.7)', padding: '8px'}
}));
Map.add(legend);

// Print band names to confirm
print('Early Composite Bands:', landsatEarly.bandNames());
print('Latest Composite Bands:', landsatLatest.bandNames());
// Export Early 2000s Composite (RGB for nice visual)
Export.image.toDrive({
  image: landsatEarly.select(['SR_B7', 'SR_B5', 'SR_B4']).visualize(urbanVis),
  description: 'Lagos_Early2000s_Urban_Composite_RGB',
  scale: 30,
  region: lagosAOI,
  maxPixels: 1e10,
  fileFormat: 'GeoTIFF'
});

// Export Latest Composite (RGB)
Export.image.toDrive({
  image: landsatLatest.select(['SR_B7', 'SR_B5', 'SR_B4']).visualize(urbanVis),
  description: 'Lagos_2024-2025_Urban_Composite_RGB',
  scale: 30,
  region: lagosAOI,
  maxPixels: 1e10,
  fileFormat: 'GeoTIFF'
});
// Load SRTM DEM (30m elevation)
var dem = ee.Image('USGS/SRTMGL1_003').clip(lagosAOI);

// Visualize elevation (low areas dark blue = flood-prone)
var demVis = {
  min: 0,
  max: 100,
  palette: ['blue', 'cyan', 'green', 'yellow', 'red']
};

Map.addLayer(dem, demVis, 'Elevation (SRTM DEM)', false); // Hidden by default

// Simple hillshade for 3D look
var hillshade = ee.Terrain.hillshade(dem);
Map.addLayer(hillshade, {}, 'Hillshade (3D Effect)', true);
// ===============================================
// 1. Simple Urban Index (NDBI) for Built-Up Detection
// NDBI = (SWIR - NIR) / (SWIR + NIR) > 0 often urban
var ndbiEarly = landsatEarly.normalizedDifference(['SR_B7', 'SR_B5']).rename('NDBI');
var ndbiLatest = landsatLatest.normalizedDifference(['SR_B7', 'SR_B5']).rename('NDBI');

// Threshold: >0.1 typically built-up in urban areas (adjust if needed)
var urbanEarly = ndbiEarly.gt(0.1);
var urbanLatest = ndbiLatest.gt(0.1);

// Add to map
Map.addLayer(urbanEarly.mask(urbanEarly), {palette: ['yellow']}, 'Built-Up Early 2000s', false);
Map.addLayer(urbanLatest.mask(urbanLatest), {palette: ['red']}, 'Built-Up 2024-2025', true);

// 2. Calculate Area (km²)
var pixelArea = ee.Image.pixelArea().divide(1e6); // km² per pixel

var urbanAreaEarly = urbanEarly.multiply(pixelArea).reduceRegion({
  reducer: ee.Reducer.sum(),
  geometry: lagosAOI,
  scale: 30,
  maxPixels: 1e10
});

var urbanAreaLatest = urbanLatest.multiply(pixelArea).reduceRegion({
  reducer: ee.Reducer.sum(),
  geometry: lagosAOI,
  scale: 30,
  maxPixels: 1e10
});

print('Built-Up Area Early 2000s (km²):', urbanAreaEarly);
print('Built-Up Area 2024-2025 (km²):', urbanAreaLatest);
print('Increase (km²):', ee.Number(urbanAreaLatest.get('NDBI')).subtract(ee.Number(urbanAreaEarly.get('NDBI'))));

// 3. Basic Flood Hazard (areas <5m elevation = high risk)
var floodHighRisk = dem.lt(5); // <5m
var floodModerate = dem.gte(5).and(dem.lt(10));

Map.addLayer(floodHighRisk.mask(floodHighRisk), {palette: ['darkblue']}, 'High Flood Risk (<5m)', true);
Map.addLayer(floodModerate.mask(floodModerate), {palette: ['lightblue']}, 'Moderate Risk (5-10m)', false);

// Export Flood Map
Export.image.toDrive({
  image: dem.visualize(demVis),
  description: 'Lagos_Elevation_Flood_Potential',
  scale: 30,
  region: lagosAOI,
  maxPixels: 1e10
});
// Overlay: Urban growth on flood risk
Map.addLayer(urbanLatest.mask(urbanLatest), {palette: ['red']}, 'Recent Urban Expansion', true);
Map.addLayer(floodHighRisk.mask(floodHighRisk), {palette: ['darkblue']}, 'High Flood Risk Overlay', true);

// Simple subsidence proxy: Very low elevation + recent urban = high risk
var subsidenceRiskProxy = dem.lt(10).and(urbanLatest);
Map.addLayer(subsidenceRiskProxy.mask(subsidenceRiskProxy), {palette: ['purple']}, 'Proxy Subsidence Risk (Low Elev + New Urban)', true);

// Export integrated map
Export.image.toDrive({
  image: landsatLatest.visualize(urbanVis).blend(dem.visualize(demVis).blend(urbanLatest.visualize({palette: ['red']}))),
  description: 'Lagos_Integrated_Urban_Flood_Risk',
  scale: 30,
  region: lagosAOI,
  maxPixels: 1e10
});