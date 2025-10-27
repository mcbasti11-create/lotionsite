# ⚡ Schnellstart - Live-Kollaboration

## 🎯 Was wurde hinzugefügt?

Ein vollständiges **Live-Kollaborations-System** mit:
- ✅ Backend-Server (Express + Socket.io)
- ✅ MongoDB-Datenbank
- ✅ Echtzeit-Updates für alle Benutzer
- ✅ Online-Status-Anzeige
- ✅ Gemeinsame Daten für alle

## 🚀 In 5 Minuten starten

### Schritt 1: MongoDB installieren (nur einmal)

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Schritt 2: Backend starten

```bash
# Im server/ Verzeichnis
cd server
npm install
npm start
```

Der Server läuft jetzt auf `http://localhost:3001`

### Schritt 3: Frontend starten

```bash
# Im Hauptverzeichnis
cd ..
npm install
npm run dev -- --host
```

Das Frontend läuft jetzt auf `http://localhost:5173`

## ✨ Testen

1. **Öffne die App in 2 Browser-Tabs**
2. **Registriere 2 verschiedene Benutzer**
3. **Erstelle eine Klasse** → Beide sehen sie sofort
4. **Bearbeite eine Seite** → Beide sehen die Änderungen live
5. **Überprüfe die Online-Anzeige** → Beide Benutzer werden als online angezeigt

## 📂 Neue Dateien

```
lotionai/
├── server/                          # Backend Server
│   ├── models/                      # Datenbank-Modelle
│   │   ├── User.js
│   │   ├── Class.js
│   │   ├── Subject.js
│   │   ├── Page.js
│   │   ├── Task.js
│   │   ├── Settings.js
│   │   └── Template.js
│   ├── middleware/
│   │   └── auth.js                  # JWT-Authentifizierung
│   ├── server.js                    # Haupt-Server
│   ├── package.json
│   ├── .env                         # Konfiguration
│   └── README.md
│
├── services/
│   └── api.ts                       # API & WebSocket Client
│
├── hooks/
│   └── useLotionStoreV2.ts         # Neuer Store mit Backend
│
├── components/
│   ├── OnlineUsersPanel.tsx        # Online-Benutzer anzeigen
│   ├── ActiveUsersIndicator.tsx    # Wer bearbeitet gerade
│   └── CollaborationIndicator.tsx  # Live-Editing Anzeige
│
└── COLLABORATION_SETUP.md          # Vollständige Anleitung
```

## 🎨 Integration in UI

### Online-Users in der Sidebar anzeigen

```tsx
import { OnlineUsersPanel } from './components/OnlineUsersPanel';

// In PrimarySidebar.tsx
<OnlineUsersPanel />
```

### Live-Editing-Indicator in PageEditor

```tsx
import { CollaborationIndicator } from './components/CollaborationIndicator';

// In PageEditor.tsx
<CollaborationIndicator pageId={pageId} />
```

## 🔄 Umschalten zwischen alt/neu

In `context/LotionContext.tsx`:

```typescript
const USE_NEW_BACKEND = true;  // false = altes localStorage-System
```

## 🌐 Für andere Geräte zugänglich machen

### Option 1: Lokales Netzwerk

```bash
# Finde deine IP-Adresse
ip addr show | grep "inet "

# Starte Frontend mit Host-Flag (bereits in Schritt 3)
npm run dev -- --host

# Zugriff von anderen Geräten im gleichen Netzwerk:
# http://DEINE_IP:5173
```

### Option 2: Produktions-Deployment

Siehe `COLLABORATION_SETUP.md` für:
- Nginx Reverse Proxy Setup
- PM2 Process Manager
- SSL/HTTPS mit Let's Encrypt
- Domain-Konfiguration

## 🔐 Wichtige Sicherheitshinweise

⚠️ **Für Production:**

1. Ändere `JWT_SECRET` in `server/.env` zu einem sicheren Wert:
   ```bash
   openssl rand -base64 32
   ```

2. Aktiviere Firewall:
   ```bash
   sudo ufw allow 3001/tcp
   sudo ufw allow 5173/tcp
   sudo ufw enable
   ```

3. Nutze HTTPS (siehe COLLABORATION_SETUP.md)

## 🐛 Häufige Probleme

### "Cannot connect to MongoDB"
```bash
sudo systemctl status mongod
sudo journalctl -u mongod -f
```

### "WebSocket connection failed"
- Prüfe ob Backend läuft: `curl http://localhost:3001`
- Überprüfe `.env` Datei im Backend
- Überprüfe `.env.local` im Frontend

### "CORS Error"
- Stelle sicher dass `CLIENT_URL` in `server/.env` korrekt ist

## 📚 Weitere Informationen

- **Vollständige Dokumentation:** `COLLABORATION_SETUP.md`
- **Backend-Dokumentation:** `server/README.md`
- **API-Endpunkte:** Siehe COLLABORATION_SETUP.md

## 💡 Tipps

- **Development:** Nutze `npm run dev` im Backend für Auto-Reload
- **Testing:** Nutze verschiedene Browser (Chrome, Firefox) für verschiedene Benutzer
- **Monitoring:** Überprüfe Browser-Console und Server-Logs für Fehler
- **Performance:** MongoDB sollte mindestens 2GB RAM haben

## 🎓 Nächste Schritte

1. [ ] Backend und Frontend starten
2. [ ] Mit 2 Benutzern testen
3. [ ] Online-Users-Panel zur Sidebar hinzufügen
4. [ ] Collaboration-Indicator zum PageEditor hinzufügen
5. [ ] Auf Server deployen (optional)

---

**Bei Fragen oder Problemen:** Siehe `COLLABORATION_SETUP.md` für detaillierte Troubleshooting-Schritte.