import { useEffect, useState } from "react";
import { graphqlClient, wsClient } from "../graphql/graphql-client";
import {
  GET_LOCATIONS,
  LOCATION_UPDATED_SUBSCRIPTION,
} from "../graphql/queries";
import { DeviceLocation } from "../types";

export function DeviceList() {
  const [devices, setDevices] = useState<Map<string, DeviceLocation>>(
    new Map()
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    graphqlClient
      .request<{ locations: DeviceLocation[] }>(GET_LOCATIONS)
      .then((data) => {
        const deviceMap = new Map<string, DeviceLocation>();
        data.locations.forEach((loc: DeviceLocation) => {
          const existing = deviceMap.get(loc.deviceId);
          if (
            !existing ||
            new Date(loc.timestamp) > new Date(existing.timestamp)
          ) {
            deviceMap.set(loc.deviceId, loc);
          }
        });
        setDevices(deviceMap);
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
          console.log(
            `New location received: ${newLocation.deviceId}, ${newLocation.latitude}, ${newLocation.longitude}`
          );
          setDevices((prev) => {
            const updated = new Map(prev);
            updated.set(newLocation.deviceId, newLocation);
            return updated;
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

  if (loading) return <div>Loading devices...</div>;

  return (
    <div style={{ padding: "20px" }}>
      <h2>Devices ({devices.size})</h2>
      <div style={{ display: "grid", gap: "10px" }}>
        {Array.from(devices.values()).map((device) => (
          <div
            key={device.deviceId}
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "15px",
            }}
          >
            <h3>{device.deviceId}</h3>
            <p>
              <strong>Location:</strong> {device.latitude.toFixed(6)},{" "}
              {device.longitude.toFixed(6)}
            </p>
            <p>
              <strong>Last Update:</strong>{" "}
              {new Date(device.timestamp).toLocaleString()}
            </p>
            <p>
              <strong>Status:</strong>{" "}
              <span
                style={{
                  color: isRecent(device.receivedAt) ? "green" : "orange",
                }}
              >
                {isRecent(device.receivedAt) ? "Active" : "Inactive"}
              </span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function isRecent(timestamp: string): boolean {
  const diff = Date.now() - new Date(timestamp).getTime();
  return diff < 60000;
}
