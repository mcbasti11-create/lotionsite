# 🚀 Live-Kollaboration Setup Guide

## Übersicht

Dieses System fügt Live-Kollaboration zu Lotion AI hinzu. Benutzer können:
- **Zusammen in Echtzeit schreiben**
- **Online-Status sehen** (wer ist gerade online)
- **Gemeinsame Klassen, Fächer und Seiten** nutzen
- **Änderungen in Echtzeit** sehen

## Architektur

```
┌─────────────────┐         WebSocket          ┌──────────────────┐
│   React Client  │ ◄─────────────────────────► │  Express Server  │
│   (Frontend)    │         REST API            │   + Socket.io    │
└─────────────────┘                             └──────────────────┘
                                                          │
                                                          ▼
                                                  ┌──────────────┐
                                                  │   MongoDB    │
                                                  └──────────────┘
```

## 📦 Installation

### 1. MongoDB installieren (Ubuntu 24)

```bash
# MongoDB Repository hinzufügen
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-7.0.gpg

echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Installation
sudo apt update
sudo apt install -y mongodb-org

# MongoDB starten
sudo systemctl start mongod
sudo systemctl enable mongod

# Status prüfen
sudo systemctl status mongod
```

### 2. Backend installieren

```bash
# In das Server-Verzeichnis wechseln
cd server

# Dependencies installieren
npm install

# .env Datei anpassen
nano .env
```

Passe die `.env` Datei an:
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/lotion-ai
JWT_SECRET=ÄNDERE_DIES_ZU_EINEM_SICHEREN_GEHEIMEN_SCHLÜSSEL
CLIENT_URL=http://YOUR_SERVER_IP:5173
```

### 3. Frontend installieren

```bash
# Im Hauptverzeichnis
npm install

# .env.local anpassen
nano .env.local
```

Passe die `.env.local` Datei an:
```env
VITE_GEMINI_API_KEY=AIzaSyCefETXwUcWqXuV89dUjelqButoct1grG8
VITE_API_URL=http://YOUR_SERVER_IP:3001
```

## 🚀 Server starten

### Backend starten (Express + Socket.io)

```bash
# Im server/ Verzeichnis
npm start

# Oder für Development (mit Auto-Reload)
npm run dev
```

Der Server läuft auf Port 3001.

### Frontend starten (Vite)

```bash
# Im Hauptverzeichnis
npm run dev -- --host
```

Das Frontend ist erreichbar unter `http://YOUR_SERVER_IP:5173`

## 🔧 Production Deployment

### Mit PM2 (Process Manager)

```bash
# PM2 installieren
sudo npm install -g pm2

# Backend starten
cd server
pm2 start server.js --name lotion-backend

# Frontend bauen
cd ..
npm run build

# Frontend mit einem Static Server (z.B. serve)
sudo npm install -g serve
pm2 start "serve -s dist -l 5173" --name lotion-frontend

# PM2 beim Systemstart ausführen
pm2 startup
pm2 save
```

### Mit Nginx (Reverse Proxy)

```bash
# Nginx installieren
sudo apt install nginx

# Nginx Konfiguration
sudo nano /etc/nginx/sites-available/lotion
```

Füge hinzu:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Socket.io WebSocket
    location /socket.io {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

```bash
# Konfiguration aktivieren
sudo ln -s /etc/nginx/sites-available/lotion /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 🔐 Firewall-Einstellungen

```bash
# Ports öffnen
sudo ufw allow 3001/tcp  # Backend
sudo ufw allow 5173/tcp  # Frontend (Development)
sudo ufw allow 80/tcp    # HTTP (Production mit Nginx)
sudo ufw allow 443/tcp   # HTTPS (Production mit SSL)
sudo ufw reload
```

## 📝 Neue Features

### 1. **Echtzeit-Kollaboration**
- Änderungen werden automatisch an alle verbundenen Clients übertragen
- Live-Updates beim Bearbeiten von Seiten

### 2. **Online-Status**
- Sehe wer gerade online ist
- Im Klassenbuch werden alle online Personen angezeigt

### 3. **Gemeinsame Datenbank**
- Alle Benutzer teilen die gleichen Klassen, Fächer und Seiten
- Änderungen sind für alle sichtbar

### 4. **Live-Editing Indicator**
- Sehe wer gerade eine Seite bearbeitet
- Aktive Benutzer werden angezeigt

## 🧪 Testen

1. **Registriere mehrere Benutzer** auf verschiedenen Geräten/Browsern
2. **Erstelle eine Klasse** - alle sollten sie sofort sehen
3. **Bearbeite eine Seite** - Änderungen sollten bei allen erscheinen
4. **Überprüfe Online-Status** - sollte in Echtzeit aktualisiert werden

## 🐛 Troubleshooting

### MongoDB verbindet nicht
```bash
# Prüfe MongoDB Status
sudo systemctl status mongod

# Logs anzeigen
sudo journalctl -u mongod -f
```

### WebSocket verbindet nicht
- Prüfe Firewall-Einstellungen
- Stelle sicher, dass die VITE_API_URL korrekt ist
- Überprüfe CORS-Einstellungen im Backend

### Frontend verbindet nicht zum Backend
- Prüfe ob Backend läuft: `curl http://localhost:3001/api/data`
- Überprüfe Browser Console auf Fehler
- Stelle sicher, dass VITE_API_URL in .env.local korrekt ist

## 📚 API-Endpunkte

### Authentifizierung
- `POST /api/auth/signup` - Registrierung
- `POST /api/auth/login` - Login

### Daten
- `GET /api/data` - Alle Benutzerdaten laden
- `GET /api/users/online` - Online-Benutzer abrufen

### Klassen & Fächer
- `POST /api/classes` - Klasse erstellen
- `POST /api/subjects` - Fach erstellen

### Seiten
- `POST /api/pages` - Seite erstellen
- `PATCH /api/pages/:id` - Seite aktualisieren
- `DELETE /api/pages/:id` - Seite löschen

### Tasks
- `POST /api/tasks` - Task erstellen
- `PATCH /api/tasks/:id` - Task aktualisieren

### WebSocket Events
- `page:join` - Seite beitreten
- `page:leave` - Seite verlassen
- `page:content` - Inhaltsänderung senden
- `cursor:move` - Cursor-Position senden

## 🎯 Nächste Schritte

1. [ ] Aktiviere den neuen Hook in `LotionContext.tsx`
2. [ ] Integriere `OnlineUsersPanel` in die Sidebar
3. [ ] Füge `ActiveUsersIndicator` zum PageEditor hinzu
4. [ ] Teste mit mehreren Benutzern

## 💡 Hinweise

- Der JWT_SECRET sollte in Production ein sehr sicherer, zufälliger String sein
- Für Production sollte HTTPS verwendet werden (z.B. mit Let's Encrypt)
- Backups der MongoDB sollten regelmäßig erstellt werden
- Rate Limiting sollte für die API implementiert werden