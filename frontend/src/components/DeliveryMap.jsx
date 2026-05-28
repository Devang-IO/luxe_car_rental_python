import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet marker icons in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Component to adjust view bounds
const ChangeView = ({ bounds }) => {
    const map = useMap();
    useEffect(() => {
        if (bounds) {
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [bounds, map]);
    return null;
};

const DeliveryMap = ({ pickupCoords, dropoffCoords, routePath }) => {
    const [bounds, setBounds] = useState(null);

    // Default center (Generic - e.g. New Delhi)
    const defaultCenter = [28.6139, 77.2090];

    useEffect(() => {
        if (pickupCoords && dropoffCoords) {
            setBounds([pickupCoords, dropoffCoords]);
        } else if (pickupCoords) {
            setBounds([pickupCoords, pickupCoords]); // Center on pickup
        }
    }, [pickupCoords, dropoffCoords]);

    return (
        <div className="h-48 w-full rounded-xl overflow-hidden border border-gray-200 relative z-0">
            <MapContainer
                center={pickupCoords || defaultCenter}
                zoom={13}
                scrollWheelZoom={false}
                style={{ height: '100%', width: '100%' }}
                className="z-0"
            >
                {/* Dark Mode Tile Layer filter applied via CSS class in parent or globally */}
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
                    className="map-tiles"
                />

                {pickupCoords && <Marker position={pickupCoords} />}
                {dropoffCoords && <Marker position={dropoffCoords} />}

                {routePath && (
                    <Polyline
                        positions={routePath}
                        color="black"
                        weight={4}
                        opacity={0.7}
                        dashArray="10, 10"
                    />
                )}

                {bounds && <ChangeView bounds={bounds} />}
            </MapContainer>

            {/* Overlay Gradient for integration */}
            <div className="absolute inset-0 pointer-events-none border-4 border-white/50 rounded-xl z-[400]"></div>
        </div>
    );
};

export default DeliveryMap;
