# Location Tracker

Real-time location tracking system with .NET Core backend, React frontends, MQTT messaging, and MongoDB storage.

## Components

- **LocationTracker** - .NET 8 API with GraphQL and MQTT
- **admin** - React dashboard with real-time map
- **client** - React app for device simulation
- **Infrastructure** - MQTT broker and MongoDB via Docker

## Quick Start

1. Start services:
```bash
docker-compose up -d
```

2. Start backend:
```bash
cd LocationTracker
dotnet run
```

3. Start admin dashboard:
```bash
cd admin
npm install && npm run dev
```

4. Start client app:
```bash
cd client
npm install && npm start
```

## Access

- Backend API: http://localhost:5248
- GraphQL: http://localhost:5248/graphql
- Admin Dashboard: http://localhost:5173
- Client App: http://localhost:3000

## Usage

Use the client app to simulate device location publishing. View real-time updates on the admin dashboard map.
