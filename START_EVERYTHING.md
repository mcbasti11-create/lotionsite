# 🚀 Start Everything - Komplette Anleitung

Diese Anleitung zeigt dir **Schritt für Schritt**, wie du das Live-Kollaborations-System startest.

## 📋 Voraussetzungen

- Node.js (v18 oder höher)
- MongoDB
- Git (optional)

## 🎬 Teil 1: Erste Einrichtung (nur einmal)

### A) MongoDB installieren (Ubuntu 24 Server)

```bash
# MongoDB 7.0 Repository hinzufügen
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-7.0.gpg

echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# MongoDB installieren
sudo apt update
sudo apt install -y mongodb-org

# MongoDB starten und autostart aktivieren
sudo systemctl start mongod
sudo systemctl enable mongod

# Status prüfen
sudo systemctl status mongod
# Sollte "active (running)" zeigen
```

### B) Firewall konfigurieren

```bash
# Ports öffnen
sudo ufw allow 3001/tcp   # Backend
sudo ufw allow 5173/tcp   # Frontend
sudo ufw reload
```

### C) Dependencies installieren

```bash
# Im Hauptverzeichnis
cd /pfad/zu/lotionai

# Frontend Dependencies
npm install

# Backend Dependencies
cd server
npm install
cd ..
```

## 🎯 Teil 2: Server starten (bei jedem Start)

### Option A: Manuell (2 Terminals)

**Terminal 1 - Backend:**
```bash
cd /pfad/zu/lotionai/server
npm start
```

Du solltest sehen:
```
✅ Connected to MongoDB
🚀 Server running on port 3001
```

**Terminal 2 - Frontend:**
```bash
cd /pfad/zu/lotionai
npm run dev -- --host
```

Du solltest sehen:
```
VITE v6.2.0  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: http://XXX.XXX.XXX.XXX:5173/
```

### Option B: Mit PM2 (Production - läuft permanent)

```bash
# PM2 installieren (einmalig)
sudo npm install -g pm2

# Backend starten
cd /pfad/zu/lotionai/server
pm2 start server.js --name lotion-backend

# Frontend bauen und starten
cd /pfad/zu/lotionai
npm run build
pm2 start "npx serve -s dist -l 5173" --name lotion-frontend

# Status prüfen
pm2 status

# Logs anzeigen
pm2 logs

# PM2 beim Boot starten
pm2 startup
pm2 save
```

**PM2 Befehle:**
```bash
pm2 stop all          # Alles stoppen
pm2 restart all       # Alles neu starten
pm2 delete all        # Alles entfernen
pm2 logs lotion-backend   # Backend Logs
pm2 logs lotion-frontend  # Frontend Logs
```

## 🌐 Teil 3: Zugriff von anderen Geräten

### A) IP-Adresse finden

```bash
# Auf dem Server
ip addr show | grep "inet " | grep -v 127.0.0.1
```

Notiere deine IP, z.B.: `192.168.1.100`

### B) .env Dateien anpassen

**Backend - `server/.env`:**
```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/lotion-ai
JWT_SECRET=ÄNDERE-DIES-ZU-EINEM-SICHEREN-SCHLÜSSEL
CLIENT_URL=http://192.168.1.100:5173
```

**Frontend - `.env.local`:**
```env
VITE_GEMINI_API_KEY=AIzaSyCefETXwUcWqXuV89dUjelqButoct1grG8
VITE_API_URL=http://192.168.1.100:3001
```

### C) Server neu starten

Nach dem Ändern der .env Dateien:

```bash
# Mit PM2
pm2 restart all

# Oder manuell: Beide Terminals mit Ctrl+C stoppen und neu starten
```

## 🧪 Teil 4: Testen

### 1. Öffne die App

**Auf dem Server-PC:**
- http://localhost:5173

**Von anderen Geräten im Netzwerk:**
- http://192.168.1.100:5173 (ersetze mit deiner IP)

### 2. Erste Schritte

1. **Registriere Benutzer 1:**
   - Klicke auf "Registrieren"
   - Vorname: Max
   - Nachname: Mustermann
   - Email: max@test.de
   - Passwort: test123

2. **Öffne einen zweiten Browser/Tab:**
   - Registriere Benutzer 2:
   - Vorname: Anna
   - Nachname: Musterfrau
   - Email: anna@test.de
   - Passwort: test123

3. **Teste die Kollaboration:**
   - Als Max: Erstelle eine neue Klasse "Mathematik"
   - Als Anna: Die Klasse sollte sofort erscheinen
   - Erstelle eine Seite und schreibe etwas
   - Beide sollten die Änderungen live sehen

### 3. Überprüfe Online-Status

- In der Sidebar sollte eine "Online Users" Anzeige sein
- Beide Benutzer sollten als online angezeigt werden
- Wenn ein Benutzer die Seite schließt, sollte er als offline erscheinen

## 🔍 Monitoring & Debugging

### Logs anzeigen

**Backend-Logs (PM2):**
```bash
pm2 logs lotion-backend
```

**Backend-Logs (manuell):**
- Im Terminal wo `npm start` läuft

**Frontend-Logs:**
- Browser DevTools (F12) → Console

**MongoDB-Logs:**
```bash
sudo journalctl -u mongod -f
```

### Status prüfen

```bash
# MongoDB Status
sudo systemctl status mongod

# PM2 Status (wenn verwendet)
pm2 status

# Ports prüfen
sudo netstat -tlnp | grep -E '3001|5173|27017'
```

### Häufige Fehler beheben

**"Cannot connect to MongoDB"**
```bash
sudo systemctl restart mongod
sudo systemctl status mongod
```

**"Port already in use"**
```bash
# Finde Prozess auf Port 3001
sudo lsof -i :3001
# Beende Prozess mit ID
sudo kill -9 <PID>
```

**"CORS Error"**
- Prüfe `CLIENT_URL` in `server/.env`
- Muss mit Frontend-URL übereinstimmen

## 🛑 Server stoppen

### Mit PM2:
```bash
pm2 stop all
```

### Manuell:
- Drücke `Ctrl+C` in beiden Terminals

### MongoDB stoppen:
```bash
sudo systemctl stop mongod
```

## 📊 Übersicht der Dienste

| Service | Port | Befehl starten | Befehl stoppen |
|---------|------|----------------|----------------|
| MongoDB | 27017 | `sudo systemctl start mongod` | `sudo systemctl stop mongod` |
| Backend | 3001 | `npm start` (in server/) | Ctrl+C |
| Frontend | 5173 | `npm run dev -- --host` | Ctrl+C |

## 🎯 Checkliste

- [ ] MongoDB installiert und läuft
- [ ] Dependencies installiert (npm install)
- [ ] .env Dateien konfiguriert
- [ ] Firewall-Ports geöffnet
- [ ] Backend läuft (Port 3001)
- [ ] Frontend läuft (Port 5173)
- [ ] Kann von anderem Gerät zugreifen
- [ ] 2 Benutzer erfolgreich registriert
- [ ] Live-Updates funktionieren
- [ ] Online-Status wird angezeigt

## 🆘 Hilfe

Wenn etwas nicht funktioniert:

1. **Prüfe die Logs** (siehe oben)
2. **Starte alle Services neu:**
   ```bash
   sudo systemctl restart mongod
   pm2 restart all
   # oder Ctrl+C und neu starten bei manueller Methode
   ```
3. **Prüfe .env Dateien** (Pfade und IPs korrekt?)
4. **Prüfe Firewall** (Ports offen?)
5. **Lies COLLABORATION_SETUP.md** für Details

## 🚀 Produktions-Setup

Für ein permanentes Production-Setup siehe:
- `COLLABORATION_SETUP.md` - Komplette Anleitung
- Nginx als Reverse Proxy
- SSL/HTTPS mit Let's Encrypt
- Automatische Backups

---

## 📝 Zusammenfassung: Schnellstart-Befehle

```bash
# 1. MongoDB starten
sudo systemctl start mongod

# 2. Backend starten (Terminal 1)
cd /pfad/zu/lotionai/server
npm start

# 3. Frontend starten (Terminal 2)
cd /pfad/zu/lotionai
npm run dev -- --host

# 4. Im Browser öffnen
# http://localhost:5173
# oder http://DEINE_IP:5173
```

**Viel Erfolg! 🎉**