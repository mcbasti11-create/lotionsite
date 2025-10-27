# 🚀 Lotion AI - Live-Kollaboration

Willkommen zum Live-Kollaborations-System für Lotion AI! Dieses System ermöglicht es mehreren Benutzern, gleichzeitig an Notizen zu arbeiten, mit Echtzeit-Updates und Online-Status-Anzeige.

## 🎯 Schnellzugriff

### Für Einsteiger (Empfohlen)
1. **[START_EVERYTHING.md](START_EVERYTHING.md)** - Komplette Schritt-für-Schritt Anleitung
   - Erste Einrichtung
   - MongoDB Installation
   - Server starten
   - Testen

2. **[QUICK_START.md](QUICK_START.md)** - Schnellstart in 5 Minuten
   - Kompakte Anleitung
   - Wichtigste Befehle
   - Schnelles Setup

### Für Entwickler
3. **[COLLABORATION_SETUP.md](COLLABORATION_SETUP.md)** - Detaillierte technische Dokumentation
   - Architektur-Details
   - API-Endpunkte
   - Deployment-Optionen
   - Troubleshooting

4. **[INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md)** - UI-Komponenten integrieren
   - Komponenten-Verwendung
   - Code-Beispiele
   - Styling-Tipps

5. **[FEATURES_OVERVIEW.md](FEATURES_OVERVIEW.md)** - Übersicht aller Features
   - Was wurde implementiert
   - Technologie-Stack
   - Datenfluss
   - Zukünftige Erweiterungen

## ⚡ Schnellstart-Befehle

```bash
# 1. MongoDB starten
sudo systemctl start mongod

# 2. Backend starten (Terminal 1)
cd server
npm install
npm start

# 3. Frontend starten (Terminal 2)
cd ..
npm install
npm run dev -- --host
```

**Fertig!** Öffne `http://localhost:5173` im Browser.

## 📋 Was wurde hinzugefügt?

### ✨ Features
- ✅ **Echtzeit-Kollaboration** - Mehrere Benutzer können gleichzeitig arbeiten
- ✅ **Online-Status** - Sehe wer gerade online ist
- ✅ **Live-Updates** - Änderungen erscheinen sofort bei allen
- ✅ **Gemeinsame Daten** - Alle teilen Klassen, Fächer, Seiten
- ✅ **Live-Editing-Anzeige** - Sehe wer gerade eine Seite bearbeitet

### 🏗️ Technologie
- **Backend:** Express + Socket.io + MongoDB
- **Frontend:** React + Socket.io-client
- **Auth:** JWT-Token-basiert
- **Real-time:** WebSocket-Kommunikation

## 📂 Neue Dateien

```
lotionai/
│
├── server/                              # 🆕 Backend-Server
│   ├── models/                          # Datenbank-Modelle
│   ├── middleware/                      # Authentifizierung
│   ├── server.js                        # Haupt-Server
│   └── package.json
│
├── services/
│   └── api.ts                          # 🆕 API & WebSocket Client
│
├── hooks/
│   └── useLotionStoreV2.ts            # 🆕 Neuer State-Manager
│
├── components/
│   ├── OnlineUsersPanel.tsx           # 🆕 Online-Benutzer
│   ├── ActiveUsersIndicator.tsx       # 🆕 Aktive Editoren
│   └── CollaborationIndicator.tsx     # 🆕 Live-Status
│
└── 📚 Dokumentation:
    ├── START_EVERYTHING.md            # 🆕 Komplett-Anleitung
    ├── QUICK_START.md                 # 🆕 Schnellstart
    ├── COLLABORATION_SETUP.md         # 🆕 Technische Doku
    ├── INTEGRATION_GUIDE.md           # 🆕 UI-Integration
    └── FEATURES_OVERVIEW.md           # 🆕 Feature-Übersicht
```

## 🎬 Demo-Ablauf

1. **Starte Backend und Frontend** (siehe Befehle oben)
2. **Öffne 2 Browser-Fenster**
3. **Registriere 2 Benutzer:**
   - Benutzer 1: max@test.de
   - Benutzer 2: anna@test.de
4. **Teste Live-Kollaboration:**
   - Erstelle eine Klasse als Benutzer 1
   - Benutzer 2 sieht sie sofort
   - Bearbeite eine Seite
   - Beide sehen Änderungen in Echtzeit
5. **Überprüfe Online-Status:**
   - Beide sollten als "online" angezeigt werden
   - Im Klassenbuch grüner Badge bei online Benutzern

## 🔧 Umschalten Alt/Neu

Du kannst jederzeit zwischen dem alten (localStorage) und neuen (Backend) System umschalten:

**In `context/LotionContext.tsx`:**
```typescript
const USE_NEW_BACKEND = true;  // false = altes System
```

## 🌐 Zugriff von anderen Geräten

### Lokales Netzwerk:
```bash
# Finde deine IP
ip addr show | grep "inet "

# In .env.local (Frontend)
VITE_API_URL=http://DEINE_IP:3001

# In server/.env (Backend)
CLIENT_URL=http://DEINE_IP:5173
```

Andere Geräte können dann zugreifen über: `http://DEINE_IP:5173`

## 📊 System-Übersicht

```
┌──────────────────────────────────────────────────┐
│  Browser 1        Browser 2        Browser 3     │
│  (Max)            (Anna)           (Tom)         │
└─────┬────────────────┬────────────────┬──────────┘
      │                │                │
      │ WebSocket      │ WebSocket      │ WebSocket
      └────────┬───────┴────────┬───────┘
               │                │
               ▼                ▼
      ┌─────────────────────────────────┐
      │   Express + Socket.io Server    │
      │   Port: 3001                    │
      └────────────┬────────────────────┘
                   │
                   ▼
          ┌─────────────────┐
          │    MongoDB      │
          │   Port: 27017   │
          └─────────────────┘
```

## 🆘 Hilfe & Troubleshooting

### Problem: "Cannot connect to MongoDB"
```bash
sudo systemctl status mongod
sudo systemctl start mongod
```

### Problem: "WebSocket connection failed"
- Prüfe ob Backend läuft: `curl http://localhost:3001`
- Prüfe `.env` Dateien
- Prüfe Firewall: `sudo ufw allow 3001/tcp`

### Problem: "No live updates"
- Öffne Browser DevTools → Console
- Sollte "✅ Connected to server" sehen
- Prüfe Network-Tab → WS (WebSocket)

### Mehr Hilfe:
- Siehe [COLLABORATION_SETUP.md](COLLABORATION_SETUP.md) → Troubleshooting-Sektion
- Prüfe Server-Logs (Terminal wo `npm start` läuft)
- Prüfe Browser Console (F12)

## 📚 Dokumentation-Übersicht

| Dokument | Zweck | Zielgruppe |
|----------|-------|------------|
| **START_EVERYTHING.md** | Komplette Anleitung von A-Z | Alle |
| **QUICK_START.md** | Schneller Einstieg | Eilige |
| **COLLABORATION_SETUP.md** | Technische Details, Deployment | Entwickler, Admins |
| **INTEGRATION_GUIDE.md** | UI-Komponenten nutzen | Frontend-Entwickler |
| **FEATURES_OVERVIEW.md** | Feature-Liste, Architektur | Alle Interessierten |
| **server/README.md** | Backend-Dokumentation | Backend-Entwickler |

## 🎓 Empfohlener Lernpfad

### 1. Für Anfänger:
1. Lies **QUICK_START.md**
2. Folge **START_EVERYTHING.md**
3. Teste mit 2 Browsern
4. Bei Problemen: Troubleshooting in **COLLABORATION_SETUP.md**

### 2. Für Entwickler:
1. Lies **FEATURES_OVERVIEW.md** - Verstehe die Architektur
2. Lies **INTEGRATION_GUIDE.md** - Lerne die APIs
3. Experimentiere mit dem Code
4. Lies **COLLABORATION_SETUP.md** - Deployment

### 3. Für System-Admins:
1. Lies **COLLABORATION_SETUP.md** - Production Setup
2. Folge "Production Deployment" Sektion
3. Setup Nginx + PM2
4. Configure Backups

## 🔐 Wichtige Hinweise

### Für Development:
- ✅ Standard-Ports (3001, 5173) sind OK
- ✅ HTTP ist OK
- ✅ Einfache Passwörter sind OK

### Für Production:
- ⚠️ Ändere `JWT_SECRET` zu einem sicheren Wert
- ⚠️ Nutze HTTPS (SSL/TLS)
- ⚠️ Nutze starke Passwörter
- ⚠️ Aktiviere Firewall
- ⚠️ Implementiere Rate-Limiting
- ⚠️ Erstelle regelmäßige Backups

## 🚀 Nächste Schritte

1. [ ] **Starte das System** (siehe [QUICK_START.md](QUICK_START.md))
2. [ ] **Teste mit 2 Benutzern**
3. [ ] **Integriere UI-Komponenten** (siehe [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md))
4. [ ] **Deploy auf Server** (siehe [COLLABORATION_SETUP.md](COLLABORATION_SETUP.md))
5. [ ] **Teile mit deinem Team**

## 🎉 Los geht's!

```bash
# Einfach diese 3 Befehle ausführen:

sudo systemctl start mongod      # 1. MongoDB starten
cd server && npm start           # 2. Backend starten
npm run dev -- --host            # 3. Frontend starten (in neuem Terminal)

# Dann im Browser: http://localhost:5173
```

**Viel Spaß mit der Live-Kollaboration! 🎊**

---

## 📞 Support

- **Bugs/Issues:** Prüfe COLLABORATION_SETUP.md → Troubleshooting
- **Fragen:** Lies die entsprechende Dokumentation
- **Feature-Requests:** Siehe FEATURES_OVERVIEW.md → Zukunft/Erweiterungen

## 📄 Lizenz

Gleiche Lizenz wie Haupt-Projekt (Lotion AI).

---

**Version:** 1.0.0  
**Erstellt:** 2024  
**Status:** ✅ Produktionsbereit  