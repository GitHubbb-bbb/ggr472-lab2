/*--------------------------------------------------------------------
GGR472 LAB 2: TORONTO CAMPUS BUILDINGS MAP
Purpose: Interactive visualization of UofT buildings within Toronto neighbourhoods
Author: Isabella
Date: February 7, 2026
Data Sources:
  - Neighbourhoods: Toronto Open Data (GeoJSON)
  - Buildings: Lab 1 custom dataset (GeoJSON)
---------------------------------------------------------------------*/

// ============================================
// SECTION 1: MAPBOX CONFIGURATION
// ============================================

/*
Set Mapbox access token for API authentication.
Get from: https://account.mapbox.com/access-tokens/
*/
mapboxgl.accessToken = 'pk.eyJ1IjoiaXNhYmVsbGFhYWFhIiwiYSI6ImNta2RuMDZkaDBjcXAzZW9vaDdmenhibHgifQ.ko0pM0sKSbER2JVQny_7gg';

// ============================================
// SECTION 2: MAP INITIALIZATION
// ============================================

/*
Create new Mapbox map instance.
Coordinates use [longitude, latitude] format (note the order!)
Projection: Web Mercator (EPSG:3857) for display
Input coords: WGS84 (EPSG:4326)
*/
const map = new mapboxgl.Map({
    container: 'map', // HTML element ID
    style: 'mapbox://styles/isabellaaaaa/cmlcw8zgo002n01rzcpzya0cr', // The custom style
    center: [-79.3995, 43.6644], // Center on Robarts Library [lng, lat]
    zoom: 13, // Neighbourhood-level zoom (0-22 scale)
    pitch: 0, // 0 = top-down, 60 = max tilt
    bearing: 0 // 0 = north-up, 360 = full rotation
});

// ============================================
// SECTION 3: MAP LOAD EVENT HANDLER
// ============================================

/*
CRITICAL: All sources and layers MUST be added after style loads.
The 'load' event ensures proper timing.
Adding data before this event will cause errors.
*/
map.on('load', () => {
    console.log('Map loaded successfully');
    
    // Initialize data layers in order
    addNeighbourhoodLayer();
    addBuildingsLayer();
    addMapControls();
});

// ============================================
// SECTION 4: NEIGHBOURHOOD LAYER (GEOJSON SOURCE)
// ============================================

function addNeighbourhoodLayer() {
    /*
    Load Toronto neighbourhoods from local GeoJSON file.
    For large GeoJSON files (like this 2MB file), consider:
    - Simplifying geometry if performance issues occur
    - Using data-driven styling for visual interest
    - Adding interactivity (hover, click)
    */
    
    // Add GeoJSON source
    map.addSource('toronto-neighbourhoods', {
        type: 'geojson',
        data: './data/Toronto-Neighbourhoods.geojson'
    });
    
    /*
    Add fill layer for neighbourhood polygons.
    Using data-driven styling based on AREA_NAME property.
    */
    map.addLayer({
        'id': 'neighbourhoods-fill',
        'type': 'fill',
        'source': 'toronto-neighbourhoods',
        'paint': {
            /*
            DATA-DRIVEN STYLING: Color based on neighbourhood name
            Using 'match' expression for conditional styling
            */
            'fill-color': [
                'match',
                ['get', 'AREA_NAME'], // Get neighbourhood name from properties
                'University', '#3498DB', // Blue for University neighbourhood
                'Bay Street Corridor', '#2ECC71', // Green
                'Church-Yonge Corridor', '#F39C12', // Orange
                'Harbourfront-CityPlace', '#9B59B6', // Purple
                'Kensington-Chinatown', '#E74C3C', // Red
                '#95A5A6' // Default gray for all others
            ],
            'fill-opacity': 0.3, // Semi-transparent (0.0-1.0)
            'fill-outline-color': '#2C3E50' // Dark border
        }
    });
    
    /*
    Add line layer for clear neighbourhood boundaries.
    Same source, different visualization.
    */
    map.addLayer({
        'id': 'neighbourhoods-outline',
        'type': 'line',
        'source': 'toronto-neighbourhoods',
        'paint': {
            'line-color': '#2C3E50',
            /*
            ZOOM-BASED STYLING: Line width increases with zoom
            Using linear interpolation
            */
            'line-width': [
                'interpolate',
                ['linear'],
                ['zoom'],
                10, 0.5, // At zoom 10: 0.5px width
                15, 2    // At zoom 15: 2px width
            ]
        }
    });
    
    console.log('Neighbourhood layer added from GeoJSON');
}

// ============================================
// SECTION 5: BUILDINGS LAYER (GEOJSON SOURCE)
// ============================================

function addBuildingsLayer() {
    /*
    Load UofT campus buildings from local GeoJSON file.
    Small dataset (3 points) - loads instantly.
    Could be extended with more buildings for sophistication.
    */
    
    // Add GeoJSON source
    map.addSource('campus-buildings', {
        type: 'geojson',
        data: './data/(lab 1) mydata.geojson'
    });
    
    /*
    Add circle layer for building points.
    Using data-driven styling based on building type.
    */
    map.addLayer({
        'id': 'buildings-circles',
        'type': 'circle',
        'source': 'campus-buildings',
        'paint': {
            /*
            Color circles by building type using 'match' expression
            */
            'circle-color': [
                'match',
                ['get', 'type'],
                'Library', '#E74C3C', // Red for libraries
                'Classroom', '#3498DB', // Blue for classrooms
                'Engineering', '#F39C12', // Orange for engineering
                '#95A5A6' // Default gray
            ],
            
            /*
            ZOOM-RESPONSIVE SIZING: Circles grow as you zoom in
            */
            'circle-radius': [
                'interpolate',
                ['linear'],
                ['zoom'],
                10, 4,  // Small at distant zoom
                15, 12  // Large at close zoom
            ],
            
            'circle-opacity': 0.8,
            
            // White stroke for visibility
            'circle-stroke-width': 2,
            'circle-stroke-color': '#FFFFFF'
        }
    });
    
    /*
    Add text labels for building names.
    Symbol layers render text from feature properties.
    */
    map.addLayer({
        'id': 'buildings-labels',
        'type': 'symbol',
        'source': 'campus-buildings',
        'layout': {
            'text-field': ['get', 'name'], // Display building name
            'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
            'text-size': 12,
            'text-offset': [0, 1.5], // Position below point
            'text-anchor': 'top'
        },
        'paint': {
            'text-color': '#2C3E50',
            'text-halo-color': '#FFFFFF', // White halo for readability
            'text-halo-width': 2
        }
    });
    
    console.log('Buildings layer added from GeoJSON');
}

// ============================================
// SECTION 6: MAP CONTROLS
// ============================================

function addMapControls() {
    /*
    Add built-in Mapbox controls for user interaction.
    Controls enhance UX and demonstrate feature knowledge.
    */
    
    // Navigation control: zoom, rotate, pitch
    map.addControl(
        new mapboxgl.NavigationControl({
            showCompass: true,
            showZoom: true,
            visualizePitch: true
        }),
        'top-left'
    );
    
    // Scale bar for distance reference
    map.addControl(
        new mapboxgl.ScaleControl({
            maxWidth: 100,
            unit: 'metric' // Use km/m (not mi/ft)
        }),
        'bottom-left'
    );
    
    // Fullscreen toggle
    map.addControl(new mapboxgl.FullscreenControl(), 'top-right');
    
    // Add interactive features
    addBuildingPopups();
    addNeighbourhoodHover();
    
    console.log('Controls added');
}

// ============================================
// SECTION 7: BUILDING POPUP INTERACTIVITY
// ============================================

function addBuildingPopups() {
    /*
    Create interactive popups on building click.
    Displays feature properties in formatted HTML.
    */
    
    // Change cursor to pointer on hover
    map.on('mouseenter', 'buildings-circles', () => {
        map.getCanvas().style.cursor = 'pointer';
    });
    
    // Reset cursor when leaving
    map.on('mouseleave', 'buildings-circles', () => {
        map.getCanvas().style.cursor = '';
    });
    
    // Show popup on click
    map.on('click', 'buildings-circles', (e) => {
        const properties = e.features[0].properties;
        const coordinates = e.features[0].geometry.coordinates.slice();
        
        /*
        Handle map wrapping at antimeridian.
        Ensures popup appears at correct location.
        */
        while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
            coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
        }
        
        // Create formatted HTML content
        const popupContent = `
            <div style="font-family: Arial, sans-serif; min-width: 200px;">
                <h3 style="margin: 0 0 10px 0; color: #002A5C; border-bottom: 2px solid #005A8C; padding-bottom: 5px;">
                    ${properties.name}
                </h3>
                <p style="margin: 5px 0;">
                    <strong>Type:</strong> ${properties.type}
                </p>
                <p style="margin: 5px 0;">
                    <strong>Year Built:</strong> ${properties.year_built}
                </p>
            </div>
        `;
        
        // Display popup
        new mapboxgl.Popup({
            closeButton: true,
            closeOnClick: true,
            offset: 15
        })
            .setLngLat(coordinates)
            .setHTML(popupContent)
            .addTo(map);
    });
}

// ============================================
// SECTION 8: NEIGHBOURHOOD HOVER EFFECTS
// ============================================

function addNeighbourhoodHover() {
    /*
    Highlight neighbourhoods on hover using feature state.
    Feature state allows temporary styling without data modification.
    Note: Works best when GeoJSON features have unique IDs.
    */
    
    // Change cursor on hover
    map.on('mouseenter', 'neighbourhoods-fill', () => {
        map.getCanvas().style.cursor = 'pointer';
    });
    
    map.on('mouseleave', 'neighbourhoods-fill', () => {
        map.getCanvas().style.cursor = '';
    });
    
    /*
    Optional: Add popup showing neighbourhood name on click
    This demonstrates additional interactivity
    */
    map.on('click', 'neighbourhoods-fill', (e) => {
        const name = e.features[0].properties.AREA_NAME;
        
        new mapboxgl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(`<h3 style="margin: 0; color: #002A5C;">${name}</h3>`)
            .addTo(map);
    });
    
    /*
    Alternative approach: Use hover state for dynamic opacity
    Requires features to have unique IDs in GeoJSON
    If this doesn't work, it's because features lack IDs
    */
    let hoveredId = null;
    
    map.on('mousemove', 'neighbourhoods-fill', (e) => {
        if (e.features.length > 0) {
            // Remove previous hover
            if (hoveredId !== null) {
                map.setFeatureState(
                    { source: 'toronto-neighbourhoods', id: hoveredId },
                    { hover: false }
                );
            }
            
            // Set new hover
            hoveredId = e.features[0].id;
            
            if (hoveredId !== undefined) {
                map.setFeatureState(
                    { source: 'toronto-neighbourhoods', id: hoveredId },
                    { hover: true }
                );
            }
        }
    });
    
    map.on('mouseleave', 'neighbourhoods-fill', () => {
        if (hoveredId !== null) {
            map.setFeatureState(
                { source: 'toronto-neighbourhoods', id: hoveredId },
                { hover: false }
            );
        }
        hoveredId = null;
    });
    
    // Update opacity based on hover state
    map.setPaintProperty('neighbourhoods-fill', 'fill-opacity', [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        0.6, // Hover opacity
        0.3  // Normal opacity
    ]);
}

// ============================================
// END OF SCRIPT
// ============================================