import { useState, useEffect } from 'react';
import type { LotionState, Class, Subject, Page, Task, User, Settings, Template, Comment, ChatMessage, StorageState, Account } from '../types';

const generateId = () => Math.random().toString(36).substring(2, 11);

const getDefaultUserData = (): Omit<LotionState, 'user'> => {
  const class1Id = generateId();
  const subject1Id = generateId();
  const page1Id = generateId();
  const now = new Date().toISOString();
  
  return {
    settings: { theme: 'dark', accentColor: '#3b82f6', fontFamily: 'font-sans', fontSize: 'text-base' },
    classes: [{ id: class1Id, name: 'Erste Schritte', color: 'blue' }],
    subjects: [{ id: subject1Id, classId: class1Id, name: 'Grundlagen' }],
    pages: [{ id: page1Id, subjectId: subject1Id, title: 'Willkommen!', content: '# Willkommen bei Lotion!\n\nDies ist deine erste Notiz. Fang an zu tippen!', createdAt: now, updatedAt: now }],
    tasks: [{id: generateId(), title: "Lotion erkunden", dueISO: now, status: 'todo', createdAt: now }],
    templates: [],
    comments: [],
    chatHistory: [],
    chatUsage: { count: 0, limit: 50 },
    activeClassId: class1Id,
    activeSubjectId: subject1Id,
    recentlyOpenedPageIds: [page1Id],
    panels: { primarySidebar: true, taskPanel: true },
  };
};


const getInitialStorageState = (): StorageState => {
  const savedState = localStorage.getItem('lotion-store');
  if (savedState) {
    const parsedState = JSON.parse(savedState);
    // Einfache Überprüfung, ob es die neue oder alte Struktur ist
    if (parsedState.accounts && parsedState.userData) {
      return parsedState;
    }
    // Migration von altem Einzelbenutzer-Zustand (sehr einfach)
    const oldUserEmail = 'user@example.com';
    return {
      accounts: [{ id: oldUserEmail, firstName: parsedState.user?.name || 'Benutzer', lastName: '', password: 'password' }],
      userData: { [oldUserEmail]: { ...parsedState, user: undefined } },
      currentUser: null, // Benutzer muss sich neu anmelden
    };
  }

  // Brandneuer Zustand
  return {
    accounts: [],
    userData: {},
    currentUser: null,
  };
};

export const useLotionStore = () => {
  const [storageState, setStorageState] = useState<StorageState>(getInitialStorageState);

  useEffect(() => {
    localStorage.setItem('lotion-store', JSON.stringify(storageState));
  }, [storageState]);
  
  const currentUserData = storageState.currentUser ? storageState.userData[storageState.currentUser] : null;
  const currentAccount = storageState.currentUser ? storageState.accounts.find(a => a.id === storageState.currentUser) : null;
  
  const isAuthenticated = !!storageState.currentUser && !!currentUserData && !!currentAccount;

  // Wrapper für alle State-Änderungen, um sicherzustellen, dass sie auf den aktuellen Benutzer angewendet werden
  const modifyCurrentUserState = (modifier: (currentState: Omit<LotionState, 'user'>) => Omit<LotionState, 'user'>) => {
    if (storageState.currentUser) {
      setStorageState(s => {
        const currentUserData = s.userData[s.currentUser!];
        if (!currentUserData) return s; // Sollte nicht passieren
        const newUserData = modifier(currentUserData);
        return {
          ...s,
          userData: {
            ...s.userData,
            [s.currentUser!]: newUserData
          }
        };
      });
    }
  };
  
  const signup = (firstName: string, lastName: string, email: string, password: string): boolean => {
    if (storageState.accounts.some(acc => acc.id === email)) {
      alert("Ein Konto mit dieser E-Mail existiert bereits.");
      return false;
    }
    const newAccount: Account = { id: email, firstName, lastName, password };
    setStorageState(s => ({
      ...s,
      accounts: [...s.accounts, newAccount],
      userData: { ...s.userData, [email]: getDefaultUserData() },
      currentUser: email
    }));
    return true;
  };
  
  const login = (email: string, password: string): boolean => {
    const account = storageState.accounts.find(acc => acc.id === email);
    if (account && account.password === password) {
      setStorageState(s => ({ ...s, currentUser: email }));
      return true;
    }
    alert("Ungültige E-Mail oder Passwort.");
    return false;
  };
  
  const logout = () => {
    setStorageState(s => ({ ...s, currentUser: null }));
  };

  const updateUser = (userUpdate: Partial<Pick<User, 'firstName' | 'lastName'>>) => {
    if (storageState.currentUser && currentAccount) {
      setStorageState(s => ({
        ...s,
        accounts: s.accounts.map(acc => 
          acc.id === s.currentUser ? { ...acc, ...userUpdate } : acc
        )
      }));
    }
  };
  
  const setActiveClassId = (id: string | null) => modifyCurrentUserState(s => ({ ...s, activeClassId: id, activeSubjectId: null }));
  const setActiveSubjectId = (id: string | null) => modifyCurrentUserState(s => ({ ...s, activeSubjectId: id }));
  const toggleTheme = () => modifyCurrentUserState(s => ({ ...s, settings: { ...s.settings, theme: s.settings.theme === 'light' ? 'dark' : 'light' }}));
  const updateSettings = (updates: Partial<Settings>) => modifyCurrentUserState(s => ({ ...s, settings: { ...s.settings, ...updates }}));
  const togglePanel = (panel: 'primarySidebar' | 'taskPanel') => modifyCurrentUserState(s => ({...s, panels: { ...s.panels, [panel]: !s.panels[panel] }}));

  const addClass = (name: string, color: string) => {
    const newClass: Class = { id: generateId(), name, color };
    modifyCurrentUserState(s => ({ ...s, classes: [...s.classes, newClass], activeClassId: newClass.id, activeSubjectId: null }));
  };

  const addSubject = (classId: string, name: string) => {
    const newSubject: Subject = { id: generateId(), classId, name };
    modifyCurrentUserState(s => ({ ...s, subjects: [...s.subjects, newSubject], activeSubjectId: newSubject.id }));
  };

  const addPage = (subjectId: string, title: string, templateId?: string): Page => {
    const template = currentUserData?.templates.find(t => t.id === templateId);
    const now = new Date().toISOString();
    const newPage: Page = {
      id: generateId(),
      subjectId,
      title,
      content: template ? template.content : `# ${title}\n\nBeginne hier zu schreiben...`,
      createdAt: now,
      updatedAt: now,
    };
    modifyCurrentUserState(s => ({ ...s, pages: [...s.pages, newPage] }));
    return newPage;
  };

  const updatePage = (pageId: string, updates: Partial<Page>) => modifyCurrentUserState(s => ({ ...s, pages: s.pages.map(p => p.id === pageId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p)}));
  
  const deletePages = (pageIds: string[]) => {
    const now = new Date().toISOString();
    modifyCurrentUserState(s => ({ ...s, pages: s.pages.map(p => pageIds.includes(p.id) ? { ...p, inTrash: true, deletedAt: now } : p) }));
  };
  
  const restorePages = (pageIds: string[]) => modifyCurrentUserState(s => ({ ...s, pages: s.pages.map(p => pageIds.includes(p.id) ? {...p, inTrash: false, deletedAt: undefined} : p) }));
  
  const permanentlyDeletePages = (pageIds: string[]) => modifyCurrentUserState(s => ({ ...s, pages: s.pages.filter(p => !pageIds.includes(p.id)), comments: s.comments.filter(c => !pageIds.includes(c.pageId)) }));
  
  const emptyTrash = () => modifyCurrentUserState(s => ({ ...s, pages: s.pages.filter(p => !p.inTrash)}));
  
  const togglePagePin = (pageId: string) => modifyCurrentUserState(s => ({ ...s, pages: s.pages.map(p => p.id === pageId ? { ...p, pinned: !p.pinned } : p) }));
  
  const addTask = (title: string, dueISO: string) => {
    const newTask: Task = { id: generateId(), title, dueISO, status: 'todo', createdAt: new Date().toISOString() };
    modifyCurrentUserState(s => ({...s, tasks: [...s.tasks, newTask]}));
  };
  
  const updateTask = (taskId: string, updates: Partial<Task>) => {
    modifyCurrentUserState(s => ({
      ...s,
      tasks: s.tasks.map(t => {
        if (t.id === taskId) {
          const wasNotDone = t.status !== 'done';
          const isNowDone = updates.status === 'done';
          const completedAt = (wasNotDone && isNowDone) ? new Date().toISOString() : (updates.status !== 'done' ? undefined : t.completedAt);
          return { ...t, ...updates, completedAt };
        }
        return t;
      })
    }));
  };
  
  const addTemplate = (pageId: string) => {
    const pageToTemplate = currentUserData?.pages.find(p => p.id === pageId);
    if (!pageToTemplate) return;
    const newTemplate: Template = { id: generateId(), name: pageToTemplate.title, content: pageToTemplate.content };
    modifyCurrentUserState(s => ({ ...s, templates: [...s.templates, newTemplate] }));
    alert(`Vorlage "${newTemplate.name}" erstellt!`);
  };
  
  const addComment = (pageId: string, content: string, parentId?: string) => {
    if (!currentAccount) return;
    const author = `${currentAccount.firstName} ${currentAccount.lastName}`.trim() || 'Anonym';
    const newComment: Comment = { id: generateId(), pageId, author, content, timestamp: new Date().toISOString(), parentId };
    modifyCurrentUserState(s => ({ ...s, comments: [...s.comments, newComment]}));
  };
  
  const logOpenedPage = (pageId: string) => {
    modifyCurrentUserState(s => {
        const newHistory = [pageId, ...s.recentlyOpenedPageIds.filter(id => id !== pageId)];
        if (newHistory.length > 20) newHistory.pop();
        return { ...s, recentlyOpenedPageIds: newHistory };
    });
  };
  
  const incrementChatUsage = () => modifyCurrentUserState(s => ({ ...s, chatUsage: { ...s.chatUsage, count: s.chatUsage.count + 1 } }));
  const increaseChatLimit = (amount: number) => modifyCurrentUserState(s => ({ ...s, chatUsage: { ...s.chatUsage, limit: s.chatUsage.limit + amount } }));
  const addMessageToChatHistory = (message: ChatMessage) => modifyCurrentUserState(s => ({ ...s, chatHistory: [...s.chatHistory, message] }));
  
  const exportData = () => {
    const dataToExport = { ...currentUserData };
    delete (dataToExport as Partial<LotionState>).activeClassId;
    delete (dataToExport as Partial<LotionState>).activeSubjectId;
    return JSON.stringify(dataToExport, null, 2);
  };

  const importData = (json: string): boolean => {
    try {
        const importedData = JSON.parse(json);
        if (!importedData.settings || !importedData.classes) throw new Error("Ungültiges Datenformat");
        modifyCurrentUserState(s => ({
          ...s, // Behalte aktive Zustände und Panels
          settings: importedData.settings,
          classes: importedData.classes,
          subjects: importedData.subjects,
          pages: importedData.pages,
          tasks: importedData.tasks,
          templates: importedData.templates || [],
          comments: importedData.comments || [],
          chatHistory: importedData.chatHistory || [],
          chatUsage: importedData.chatUsage || { count: 0, limit: 50 },
          recentlyOpenedPageIds: importedData.recentlyOpenedPageIds || [],
        }));
        return true;
    } catch (e) {
        console.error("Datenimport fehlgeschlagen:", e);
        alert("Datenimport fehlgeschlagen. Bitte überprüfen Sie das Dateiformat.");
        return false;
    }
  };

  // Erstelle das User-Objekt dynamisch
  const user: User = {
    firstName: currentAccount?.firstName || '',
    lastName: currentAccount?.lastName || '',
    initials: `${currentAccount?.firstName?.[0] || ''}${currentAccount?.lastName?.[0] || ''}`.toUpperCase()
  };

  return {
    ...(currentUserData || getDefaultUserData()),
    user,
    isAuthenticated,
    // FIX: Expose properties for ClassbookView.
    accounts: storageState.accounts,
    userData: storageState.userData,
    currentUser: storageState.currentUser,
    login,
    signup,
    logout,
    setActiveClassId,
    setActiveSubjectId,
    updateUser,
    toggleTheme,
    addClass,
    addSubject,
    addPage,
    updatePage,
    deletePages,
    restorePages,
    permanentlyDeletePages,
    emptyTrash,
    togglePagePin,
    addTask,
    updateTask,
    updateSettings,
    togglePanel,
    exportData,
    importData,
    addTemplate,
    addComment,
    logOpenedPage,
    incrementChatUsage,
    increaseChatLimit,
    addMessageToChatHistory,
  };
};