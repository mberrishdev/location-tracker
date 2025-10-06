import React, { useState, useEffect, useRef } from "react";
import mqtt from "mqtt";
import "./App.css";

function App() {
  const [client, setClient] = useState(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [deviceId, setDeviceId] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [liveTracking, setLiveTracking] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (!liveTracking || !deviceId || !connected) return;

    const updateInterval =
      parseInt(process.env.REACT_APP_LOCATION_UPDATE_INTERVAL) || 1000;

    const interval = setInterval(() => {
      getCurrentLocation();
      if (client && latitude && longitude) {
        const publishTopic = `devices/${deviceId}/location`;
        const payload = JSON.stringify({
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          timestamp: new Date().toISOString(),
        });

        console.log(`Publishing location to ${deviceId}`, payload);
        client.publish(publishTopic, payload, (err) => {
          if (!err) {
            console.log(`Live location published to ${publishTopic}`);
          } else {
            console.error("Publish error:", err);
          }
        });
      }
    }, updateInterval);

    return () => clearInterval(interval);
  }, [liveTracking, deviceId, connected, client, latitude, longitude]);

  useEffect(() => {
    const mqttUrl = process.env.REACT_APP_MQTT_URL || "ws://localhost:9001";
    const mqttClient = mqtt.connect(mqttUrl);

    mqttClient.on("connect", () => {
      console.log("Connected to MQTT broker");
      setConnected(true);
      const subscribeTopic =
        process.env.REACT_APP_MQTT_TOPIC || "devices/+/location";
      mqttClient.subscribe(subscribeTopic, (err) => {
        if (!err) {
          console.log(`Subscribed to ${subscribeTopic}`);
        }
      });
    });

    mqttClient.on("message", (topic, message) => {
      const msg = {
        topic,
        message: message.toString(),
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, msg]);
    });

    mqttClient.on("error", (error) => {
      console.error("MQTT Error:", error);
    });

    setClient(mqttClient);

    return () => {
      if (mqttClient) {
        mqttClient.end();
      }
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const publishLocation = () => {
    if (client && connected && deviceId && latitude && longitude) {
      const publishTopic = `devices/${deviceId}/location`;
      const payload = JSON.stringify({
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        timestamp: new Date().toISOString(),
      });

      client.publish(publishTopic, payload, (err) => {
        if (!err) {
          console.log(`Location published to ${publishTopic}`);
        } else {
          console.error("Publish error:", err);
        }
      });
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude.toString());
          setLongitude(position.coords.longitude.toString());
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Location Tracker MQTT</h1>
        <div className="status">
          Status:{" "}
          <span className={connected ? "connected" : "disconnected"}>
            {connected ? "Connected" : "Disconnected"}
          </span>
        </div>

        <div className="controls">
          <div className="input-group">
            <label>Device ID:</label>
            <input
              type="text"
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
              placeholder="my-device-123"
            />
          </div>

          <div className="input-group">
            <label>Latitude:</label>
            <input
              type="number"
              step="0.000001"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="51.5074"
              readOnly
            />
          </div>

          <div className="input-group">
            <label>Longitude:</label>
            <input
              type="number"
              step="0.000001"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="-0.1278"
              readOnly
            />
          </div>

          <button onClick={getCurrentLocation}>Refresh Location</button>
          <button
            onClick={publishLocation}
            disabled={!connected || !deviceId || !latitude || !longitude}
          >
            Publish Once
          </button>
          <button
            onClick={() => setLiveTracking(!liveTracking)}
            disabled={!connected || !deviceId}
            style={{
              backgroundColor: liveTracking ? "#f44336" : "#4CAF50",
            }}
          >
            {liveTracking ? "Stop Live Tracking" : "Start Live Tracking"}
          </button>
        </div>

        {liveTracking && (
          <div
            style={{
              backgroundColor: "#4CAF50",
              color: "white",
              padding: "10px",
              borderRadius: "4px",
              marginTop: "10px",
              fontWeight: "bold",
            }}
          >
            🔴 LIVE - Publishing location every{" "}
            {parseInt(process.env.REACT_APP_LOCATION_UPDATE_INTERVAL) || 1000}ms
          </div>
        )}
      </header>
    </div>
  );
}

export default App;
