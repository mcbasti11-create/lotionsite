# ✅ Installations-Checkliste

Nutze diese Checkliste um sicherzustellen, dass alles korrekt installiert und konfiguriert ist.

## 📋 Pre-Installation

### System-Anforderungen
- [ ] Ubuntu 24 / Debian / Windows mit WSL
- [ ] Node.js v18+ installiert (`node --version`)
- [ ] npm installiert (`npm --version`)
- [ ] mindestens 2GB freier RAM
- [ ] mindestens 1GB freier Speicherplatz

### Netzwerk
- [ ] Port 3001 verfügbar (Backend)
- [ ] Port 5173 verfügbar (Frontend)
- [ ] Port 27017 verfügbar (MongoDB)

## 🗄️ MongoDB Installation

### Ubuntu/Debian:
- [ ] Repository hinzugefügt
  ```bash
  curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
    sudo gpg --dearmor -o /usr/share/keyrings/mongodb-server-7.0.gpg
  ```
- [ ] MongoDB installiert
  ```bash
  sudo apt install -y mongodb-org
  ```
- [ ] MongoDB gestartet
  ```bash
  sudo systemctl start mongod
  ```
- [ ] MongoDB Status OK
  ```bash
  sudo systemctl status mongod
  # Sollte "active (running)" zeigen
  ```
- [ ] Auto-Start aktiviert
  ```bash
  sudo systemctl enable mongod
  ```

### Windows (Alternative):
- [ ] MongoDB Community Edition heruntergeladen
- [ ] Installation durchgeführt
- [ ] Als Windows Service läuft

## 🔧 Backend Installation

- [ ] In server/ Verzeichnis gewechselt
  ```bash
  cd server
  ```
- [ ] Dependencies installiert
  ```bash
  npm install
  ```
- [ ] Keine Fehler bei Installation
- [ ] `.env` Datei erstellt (kopiere von `.env.example` oder manuell)
- [ ] `.env` Datei konfiguriert:
  - [ ] `PORT=3001` gesetzt
  - [ ] `MONGODB_URI=mongodb://localhost:27017/lotion-ai` gesetzt
  - [ ] `JWT_SECRET` auf sicheren Wert gesetzt
  - [ ] `CLIENT_URL` korrekt gesetzt (z.B. `http://localhost:5173`)

## 🎨 Frontend Installation

- [ ] Zurück ins Hauptverzeichnis
  ```bash
  cd ..
  ```
- [ ] Dependencies installiert
  ```bash
  npm install
  ```
- [ ] Keine Fehler bei Installation
- [ ] `.env.local` Datei existiert
- [ ] `.env.local` konfiguriert:
  - [ ] `VITE_GEMINI_API_KEY` gesetzt
  - [ ] `VITE_API_URL=http://localhost:3001` gesetzt

## 🔥 Firewall Konfiguration

### Ubuntu/Linux:
- [ ] UFW installiert
  ```bash
  sudo apt install ufw
  ```
- [ ] Ports geöffnet:
  ```bash
  sudo ufw allow 3001/tcp
  sudo ufw allow 5173/tcp
  sudo ufw allow 27017/tcp  # nur wenn remote MongoDB
  ```
- [ ] Firewall aktiviert
  ```bash
  sudo ufw enable
  ```
- [ ] Status geprüft
  ```bash
  sudo ufw status
  ```

### Windows:
- [ ] Firewall-Regeln für Ports 3001, 5173, 27017 erstellt

## 🚀 Erster Start

### Backend:
- [ ] Backend-Terminal geöffnet
- [ ] In `server/` Verzeichnis
- [ ] Backend gestartet
  ```bash
  npm start
  ```
- [ ] Folgende Meldungen erscheinen:
  - [ ] `✅ Connected to MongoDB`
  - [ ] `🚀 Server running on port 3001`
- [ ] Keine Fehler in der Console

### Frontend:
- [ ] Frontend-Terminal geöffnet (neues Terminal)
- [ ] Im Hauptverzeichnis
- [ ] Frontend gestartet
  ```bash
  npm run dev -- --host
  ```
- [ ] Vite startet ohne Fehler
- [ ] URLs werden angezeigt:
  - [ ] `Local: http://localhost:5173/`
  - [ ] `Network: http://XXX.XXX.XXX.XXX:5173/`

## 🧪 Funktions-Tests

### Basic Connection:
- [ ] Backend erreichbar:
  ```bash
  curl http://localhost:3001
  # Sollte etwas zurückgeben (auch wenn Fehler)
  ```
- [ ] Frontend im Browser öffnen: `http://localhost:5173`
- [ ] Seite lädt ohne Fehler
- [ ] Login/Signup-Seite erscheint

### Benutzer-Registrierung:
- [ ] Neuen Benutzer registrieren:
  - [ ] Vorname: Test
  - [ ] Nachname: User
  - [ ] Email: test@test.de
  - [ ] Passwort: test123
- [ ] Registrierung erfolgreich
- [ ] Automatisch eingeloggt
- [ ] Dashboard wird angezeigt

### Daten erstellen:
- [ ] Neue Klasse erstellen (z.B. "Test-Klasse")
- [ ] Klasse erscheint in der Sidebar
- [ ] Neues Fach erstellen
- [ ] Neue Seite erstellen
- [ ] Seite öffnen und Text eingeben
- [ ] Text wird gespeichert

### Live-Kollaboration testen:
- [ ] Zweites Browser-Fenster/Tab öffnen
- [ ] Zweiten Benutzer registrieren (test2@test.de)
- [ ] In zweitem Browser: Klasse von Benutzer 1 sichtbar?
  - [ ] ✅ Ja → Live-Sync funktioniert!
  - [ ] ❌ Nein → Prüfe WebSocket-Verbindung
- [ ] Als Benutzer 1: Neue Klasse erstellen
- [ ] Bei Benutzer 2: Klasse erscheint automatisch?
  - [ ] ✅ Ja → Perfekt!
  - [ ] ❌ Nein → Siehe Troubleshooting

### Online-Status:
- [ ] In Browser 1: Benutzer 2 wird als "online" angezeigt?
- [ ] In Browser 2: Benutzer 1 wird als "online" angezeigt?
- [ ] Browser 1 schließen
- [ ] In Browser 2: Benutzer 1 wird als "offline" angezeigt?

### WebSocket-Verbindung:
- [ ] Browser DevTools öffnen (F12)
- [ ] Network-Tab → WS (WebSocket) Filter
- [ ] WebSocket-Verbindung zu Server sichtbar?
- [ ] Status: 101 (Switching Protocols)?
- [ ] Console: "✅ Connected to server"?

## 🌐 Netzwerk-Zugriff (Optional)

### Für Zugriff von anderen Geräten:
- [ ] Server-IP-Adresse ermittelt
  ```bash
  ip addr show | grep "inet "
  ```
- [ ] `.env` Dateien mit IP aktualisiert:
  - [ ] Backend: `CLIENT_URL=http://SERVER_IP:5173`
  - [ ] Frontend: `VITE_API_URL=http://SERVER_IP:3001`
- [ ] Services neu gestartet
- [ ] Von anderem Gerät erreichbar: `http://SERVER_IP:5173`
- [ ] Login funktioniert
- [ ] Live-Updates funktionieren

## 🔒 Sicherheit (Production)

### Wenn auf Production:
- [ ] `JWT_SECRET` auf sicheren Wert geändert
  ```bash
  openssl rand -base64 32
  ```
- [ ] HTTPS eingerichtet (Let's Encrypt)
- [ ] Nginx als Reverse Proxy
- [ ] MongoDB-Zugriff abgesichert
- [ ] Firewall korrekt konfiguriert
- [ ] Regelmäßige Backups eingerichtet
- [ ] Monitoring eingerichtet (optional)

## 🎯 Optionale Komponenten

### PM2 Process Manager:
- [ ] PM2 installiert
  ```bash
  sudo npm install -g pm2
  ```
- [ ] Backend mit PM2 gestartet
  ```bash
  cd server
  pm2 start server.js --name lotion-backend
  ```
- [ ] Frontend gebaut
  ```bash
  npm run build
  ```
- [ ] Frontend mit PM2 gestartet
  ```bash
  pm2 start "npx serve -s dist -l 5173" --name lotion-frontend
  ```
- [ ] PM2 Auto-Start konfiguriert
  ```bash
  pm2 startup
  pm2 save
  ```

### Nginx (Production):
- [ ] Nginx installiert
- [ ] Konfiguration erstellt (`/etc/nginx/sites-available/lotion`)
- [ ] Symlink erstellt (`/etc/nginx/sites-enabled/lotion`)
- [ ] Nginx neu geladen
- [ ] Reverse Proxy funktioniert

## 📊 Status-Übersicht

### Nach erfolgreicher Installation sollte Folgendes laufen:

```bash
# MongoDB
sudo systemctl status mongod
# ✅ Active (running)

# Backend (falls PM2)
pm2 status
# ✅ lotion-backend | online

# Frontend (falls PM2)
pm2 status
# ✅ lotion-frontend | online

# Ports in Verwendung
sudo netstat -tlnp | grep -E '3001|5173|27017'
# ✅ Alle drei Ports sollten LISTEN
```

## ✅ Erfolg!

Wenn alle Checkboxen ✅ sind, ist dein System bereit!

### Was jetzt?
1. **Teste ausgiebig** mit mehreren Benutzern
2. **Integriere UI-Komponenten** (siehe INTEGRATION_GUIDE.md)
3. **Deploye auf Production** (siehe COLLABORATION_SETUP.md)
4. **Teile mit deinem Team!**

## ❌ Probleme?

### Wenn etwas nicht funktioniert:

1. **Prüfe Logs:**
   ```bash
   # Backend
   pm2 logs lotion-backend
   # oder Terminal-Output bei manuellem Start
   
   # MongoDB
   sudo journalctl -u mongod -f
   
   # Frontend (Browser Console)
   F12 → Console
   ```

2. **Prüfe Verbindungen:**
   ```bash
   # MongoDB
   mongosh
   
   # Backend
   curl http://localhost:3001
   
   # Frontend
   curl http://localhost:5173
   ```

3. **Lies Troubleshooting:**
   - COLLABORATION_SETUP.md → Troubleshooting-Sektion
   - START_EVERYTHING.md → Debugging-Sektion

4. **Starte alles neu:**
   ```bash
   sudo systemctl restart mongod
   pm2 restart all
   # oder Terminals mit Ctrl+C stoppen und neu starten
   ```

## 📞 Weitere Hilfe

- **Dokumentation:** Siehe README_COLLABORATION.md
- **Detaillierte Anleitung:** START_EVERYTHING.md
- **Technische Details:** COLLABORATION_SETUP.md

---

**Viel Erfolg! 🚀**