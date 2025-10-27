# 🎨 UI-Integration Guide

So integrierst du die neuen Live-Kollaborations-Features in die Benutzeroberfläche.

## ✨ Verfügbare Komponenten

### 1. OnlineUsersPanel
Zeigt alle online Benutzer an mit Status-Indikator.

**Verwendung:**
```tsx
import { OnlineUsersPanel } from './components/OnlineUsersPanel';

// In der Sidebar oder einem anderen Bereich
<OnlineUsersPanel />
```

### 2. CollaborationIndicator
Zeigt an, welche Benutzer gerade eine Seite bearbeiten.

**Verwendung im PageEditor:**
```tsx
import { CollaborationIndicator } from './components/CollaborationIndicator';

// Am Anfang der Seite, über dem Editor
<CollaborationIndicator pageId={pageId} />
```

### 3. ActiveUsersIndicator
Kompakte Anzeige von aktiven Benutzern mit Avataren.

**Verwendung:**
```tsx
import { ActiveUsersIndicator } from './components/ActiveUsersIndicator';

// Mit aktiven Benutzern einer Seite
<ActiveUsersIndicator activeUsers={page.activeUsers || []} />
```

## 🔧 Integration in bestehende Komponenten

### A) PrimarySidebar - Online Users hinzufügen

**Datei:** `components/PrimarySidebar.tsx`

**Schritt 1:** Import hinzufügen
```tsx
import { OnlineUsersPanel } from './OnlineUsersPanel';
```

**Schritt 2:** Am Ende der Sidebar (vor dem schließenden div):
```tsx
const PrimarySidebar: React.FC<PrimarySidebarProps> = ({ onOpenSettings }) => {
  // ... bestehender Code ...

  return (
    <div className="w-64 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col">
      {/* ... bestehender Header und Nav ... */}
      
      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {/* ... bestehende Navigation ... */}
      </nav>

      {/* 🆕 NEU: Online Users Panel */}
      <OnlineUsersPanel />

      {/* ... Footer mit Logout etc. ... */}
    </div>
  );
};
```

### B) PageEditor - Live-Editing Anzeige

**Datei:** `components/PageEditor.tsx`

**Schritt 1:** Import hinzufügen
```tsx
import { CollaborationIndicator } from './CollaborationIndicator';
import { apiService } from '../services/api';
```

**Schritt 2:** useEffect für Page Join/Leave hinzufügen
```tsx
const PageEditor: React.FC<PageEditorProps> = ({ onToggleComments }) => {
  const { pageId } = useParams<{ pageId: string }>();
  
  // ... bestehender Code ...

  // 🆕 NEU: Join/Leave Page für Live-Kollaboration
  useEffect(() => {
    if (pageId && apiService.socket) {
      apiService.joinPage(pageId);
      
      return () => {
        apiService.leavePage(pageId);
      };
    }
  }, [pageId]);

  // ... restlicher Code ...
};
```

**Schritt 3:** Collaboration Indicator anzeigen
```tsx
return (
  <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
    {/* 🆕 NEU: Zeige wer gerade bearbeitet */}
    {pageId && <CollaborationIndicator pageId={pageId} />}

    {/* Header mit Titel */}
    <div className="border-b border-gray-200 dark:border-gray-800 p-4">
      {/* ... bestehender Header ... */}
    </div>

    {/* ... restlicher Editor ... */}
  </div>
);
```

**Schritt 4:** Live-Content-Updates senden
```tsx
const handleContentInput = useCallback((e: React.FormEvent<HTMLDivElement>) => {
  if (isUpdatingFromState.current) return;
  
  const target = e.currentTarget;
  const markdownContent = htmlToMarkdown(target.innerHTML);
  setContent(markdownContent);
  updateWordAndCharCount(target.innerText);

  // 🆕 NEU: Sende Updates an andere Benutzer
  if (pageId && apiService.socket) {
    apiService.updatePageContent(pageId, markdownContent);
  }
}, [pageId]);
```

### C) ClassbookView - Online-Status Integration

**Datei:** `components/ClassbookView.tsx`

**Schritt 1:** Zugriff auf Online-Users
```tsx
const ClassbookView: React.FC = () => {
  const { accounts, onlineUsers } = useLotionContext();
  
  // Kombiniere accounts mit Online-Status
  const accountsWithStatus = accounts.map(account => ({
    ...account,
    isOnline: onlineUsers.some(u => u.email === account.id)
  }));

  // ... restlicher Code ...
};
```

**Schritt 2:** Online-Status in der Liste anzeigen
```tsx
{accountsWithStatus.map(account => (
  <div key={account.id} className="flex items-center gap-3 p-3 border-b">
    <div className="relative">
      {/* Avatar */}
      <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white">
        {account.firstName[0]}{account.lastName[0]}
      </div>
      
      {/* 🆕 NEU: Online Status Indicator */}
      {account.isOnline && (
        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
      )}
    </div>
    
    <div className="flex-1">
      <p className="font-medium">{account.firstName} {account.lastName}</p>
      <p className="text-sm text-gray-500">{account.id}</p>
      
      {/* 🆕 NEU: Online/Offline Badge */}
      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
        account.isOnline 
          ? 'bg-green-100 text-green-800' 
          : 'bg-gray-100 text-gray-800'
      }`}>
        {account.isOnline ? '🟢 Online' : '⚫ Offline'}
      </span>
    </div>
  </div>
))}
```

### D) Workspace - Connection Status

**Datei:** `components/Workspace.tsx`

**Schritt 1:** Connection Status anzeigen
```tsx
import { useLotionContext } from '../context/LotionContext';

const Workspace: React.FC = () => {
  const { isConnected } = useLotionContext();

  return (
    <div className="flex-1 flex flex-col">
      {/* 🆕 NEU: Connection Status Banner */}
      {!isConnected && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800 px-4 py-2">
          <p className="text-sm text-yellow-800 dark:text-yellow-200 flex items-center gap-2">
            <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
            Verbindung zum Server unterbrochen. Versuche erneut zu verbinden...
          </p>
        </div>
      )}

      {/* ... restlicher Workspace ... */}
    </div>
  );
};
```

## 🔄 Live-Updates empfangen

Die Live-Updates werden automatisch durch den `useLotionStoreV2` Hook verwaltet. Socket.io Events werden automatisch empfangen und der State wird aktualisiert.

**Automatisch synchronisierte Events:**
- ✅ `class:created` - Neue Klasse
- ✅ `subject:created` - Neues Fach
- ✅ `page:created` - Neue Seite
- ✅ `page:updated` - Seite aktualisiert
- ✅ `page:deleted` - Seite gelöscht
- ✅ `task:created` - Neuer Task
- ✅ `task:updated` - Task aktualisiert
- ✅ `users:online` - Online-Users aktualisiert

## 🎨 Styling-Tipps

### Online-Status Dot
```css
/* Grün = Online */
.online-dot {
  @apply w-3 h-3 bg-green-500 rounded-full border-2 border-white;
}

/* Mit Pulsieren */
.online-dot-animated {
  @apply w-3 h-3 bg-green-500 rounded-full border-2 border-white animate-pulse;
}
```

### Live-Badge
```tsx
<div className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/20 rounded-full">
  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
  <span className="text-xs font-medium text-green-700 dark:text-green-300">
    Live
  </span>
</div>
```

### Avatar-Stack (mehrere Benutzer)
```tsx
<div className="flex -space-x-2">
  {users.map((user, index) => (
    <div
      key={user.id}
      className="w-8 h-8 rounded-full bg-blue-500 border-2 border-white"
      style={{ zIndex: users.length - index }}
    >
      {user.initials}
    </div>
  ))}
</div>
```

## 🧪 Testen der Integration

1. **Starte Backend und Frontend**
2. **Öffne 2 Browser-Fenster**
3. **Registriere 2 Benutzer**
4. **Teste jede Komponente:**
   - OnlineUsersPanel sollte beide Benutzer zeigen
   - CollaborationIndicator sollte aktive Editoren anzeigen
   - Änderungen sollten live erscheinen

## 🐛 Troubleshooting

### "Komponente zeigt keine Daten"
- Prüfe ob `USE_NEW_BACKEND = true` in `LotionContext.tsx`
- Prüfe Browser Console auf Fehler
- Prüfe ob Backend läuft und verbunden ist

### "Online-Status aktualisiert nicht"
- Prüfe WebSocket-Verbindung in Browser DevTools → Network → WS
- Sollte `socket.io` Verbindung sehen

### "Änderungen nicht live"
- Prüfe ob `apiService.socket.connected === true`
- Prüfe Server-Logs für Socket.io Events

## 📚 Weitere Ressourcen

- **API Dokumentation:** `services/api.ts`
- **Backend Events:** `server/server.js`
- **State Management:** `hooks/useLotionStoreV2.ts`

---

**Tipp:** Du kannst jederzeit zwischen altem (localStorage) und neuem (Backend) System umschalten, indem du `USE_NEW_BACKEND` in `LotionContext.tsx` änderst!