import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { graphqlClient, wsClient } from "../graphql/graphql-client";
import {
  GET_LOCATIONS,
  LOCATION_UPDATED_SUBSCRIPTION,
} from "../graphql/queries";
import { DeviceLocation } from "../types";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

export function LocationMap() {
  const [locations, setLocations] = useState<DeviceLocation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    graphqlClient
      .request<{ locations: DeviceLocation[] }>(GET_LOCATIONS)
      .then((data) => {
        const latestLocations = data.locations.reduce(
          (acc: Record<string, DeviceLocation>, loc: DeviceLocation) => {
            if (
              !acc[loc.deviceId] ||
              new Date(loc.timestamp) > new Date(acc[loc.deviceId].timestamp)
            ) {
              acc[loc.deviceId] = loc;
            }
            return acc;
          },
          {}
        );

        setLocations(Object.values(latestLocations));
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching locations:", error);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const unsubscribe = wsClient.subscribe(
      {
        query: LOCATION_UPDATED_SUBSCRIPTION,
      },
      {
        next: (data: { data: { onLocationUpdated: DeviceLocation } }) => {
          const newLocation = data.data.onLocationUpdated;
          setLocations((prev) => {
            const filtered = prev.filter(
              (loc) => loc.deviceId !== newLocation.deviceId
            );
            return [...filtered, newLocation];
          });
        },
        error: (error) => {
          console.error("Subscription error:", error);
        },
        complete: () => {
          console.log("Subscription complete");
        },
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  if (loading) return <div>Loading map...</div>;

  return (
    <div style={{ height: "600px", width: "100%" }}>
      <MapContainer
        center={[41.7, 44.73]}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {locations.map((location) => (
          <Marker
            key={location.deviceId}
            position={[location.latitude, location.longitude]}
          >
            <Popup>
              <div>
                <h3>Device: {location.deviceId}</h3>
                <p>Lat: {location.latitude.toFixed(6)}</p>
                <p>Lng: {location.longitude.toFixed(6)}</p>
                <p>Time: {new Date(location.timestamp).toLocaleString()}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
