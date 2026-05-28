
// locationUtils.js

// 1. Geocoding (Address -> Lat/Lng) using Nominatim
export const geocodeAddress = async (address) => {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`);
        const data = await response.json();
        if (data && data.length > 0) {
            return {
                lat: parseFloat(data[0].lat),
                lng: parseFloat(data[0].lon),
                display_name: data[0].display_name
            };
        }
        return null;
    } catch (error) {
        console.error("Geocoding failed:", error);
        return null;
    }
};

// 2. Reverse Geocoding (Lat/Lng -> Address)
export const reverseGeocode = async (lat, lng) => {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        const data = await response.json();
        return data ? data.display_name : null;
    } catch (error) {
        console.error("Reverse geocoding failed:", error);
        return null;
    }
};

// 3. Routing (Point A -> Point B) using OSRM
export const getRoute = async (startCoords, endCoords) => {
    try {
        // OSRM expects: longitude,latitude
        const start = `${startCoords[1]},${startCoords[0]}`;
        const end = `${endCoords[1]},${endCoords[0]}`;

        const url = `http://router.project-osrm.org/route/v1/driving/${start};${end}?overview=full&geometries=geojson`;

        const response = await fetch(url);
        const data = await response.json();

        if (data.code === 'Ok' && data.routes.length > 0) {
            const route = data.routes[0];
            return {
                distanceKm: (route.distance / 1000).toFixed(1), // Meters to KM
                durationMin: Math.round(route.duration / 60),   // Seconds to Minutes
                geometry: route.geometry.coordinates.map(coord => [coord[1], coord[0]]) // Convert back to [lat, lng] for Leaflet
            };
        }
        return null;
    } catch (error) {
        console.error("Routing failed:", error);
        return null;
    }
};

// 4. Haversine Distance (Fallback)
export const calculateHaversine = (coords1, coords2) => {
    const toRad = (x) => x * Math.PI / 180;
    const R = 6371; // Earth radius in km

    const dLat = toRad(coords2[0] - coords1[0]);
    const dLon = toRad(coords2[1] - coords1[1]);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(coords1[0])) * Math.cos(toRad(coords2[0])) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
};
