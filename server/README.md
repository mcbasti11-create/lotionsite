# Lotion AI Backend Server

Backend-Server für Live-Kollaboration in Lotion AI.

## Features

- ✅ REST API für alle CRUD-Operationen
- ✅ WebSocket-basierte Echtzeit-Kommunikation
- ✅ JWT-Authentifizierung
- ✅ MongoDB als Datenbank
- ✅ Online-Status Tracking
- ✅ Live-Editing mit mehreren Benutzern

## Installation

```bash
npm install
```

## Konfiguration

Erstelle eine `.env` Datei:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/lotion-ai
JWT_SECRET=your-super-secret-jwt-key
CLIENT_URL=http://localhost:5173
```

## Starten

```bash
# Production
npm start

# Development (mit Auto-Reload)
npm run dev
```

## API Dokumentation

Siehe `../COLLABORATION_SETUP.md` für vollständige Dokumentation.

## Struktur

```
server/
├── models/          # MongoDB-Schemas
│   ├── User.js
│   ├── Class.js
│   ├── Subject.js
│   ├── Page.js
│   ├── Task.js
│   ├── Settings.js
│   └── Template.js
├── middleware/      # Express-Middleware
│   └── auth.js
├── server.js        # Haupt-Server-Datei
├── package.json
└── .env
```

## Deployment

Siehe `../COLLABORATION_SETUP.md` für Deployment-Anweisungen.