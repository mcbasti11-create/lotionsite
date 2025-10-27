

export interface Account {
  id: string; // email
  firstName: string;
  lastName: string;
  password: string; // In einer echten App sollte dies ein Hash sein
  isOnline?: boolean; // Online status for ClassbookView
}

export interface OnlineUser {
  _id: string;
  email: string;
  firstName: string;
  lastName: string;
  initials: string;
  isOnline: boolean;
  lastSeen: string;
  currentPage?: string;
}

export interface ActiveUser {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  cursor?: {
    line: number;
    column: number;
  };
}

export interface Class {
  id: string;
  name: string;
  color: string;
  teacher?: string;
}

export interface Subject {
  id: string;
  classId: string;
  name: string;
}

export interface Comment {
    id: string;
    pageId: string;
    author: string;
    content: string;
    timestamp: string;
    parentId?: string;
}

export interface Page {
  id: string;
  subjectId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  coverImage?: string;
  pinned?: boolean;
  comments?: Comment[];
  inTrash?: boolean;
  deletedAt?: string;
  activeUsers?: ActiveUser[];
}

export type TaskStatus = 'todo' | 'inprogress' | 'done';

export interface Task {
  id: string;
  title: string;
  dueISO: string;
  status: TaskStatus;
  createdAt: string;
  completedAt?: string;
}

// Dies ist jetzt das Benutzerprofil, das vom Konto abgeleitet wird
export interface User {
  _id?: string; // MongoDB ID from backend
  email?: string; // User email from backend
  firstName: string;
  lastName: string;
  initials: string;
}

export interface Settings {
  theme: 'light' | 'dark';
  accentColor: string;
  fontFamily: string;
  fontSize: string;
}

export interface Template {
    id: string;
    name: string;
    content: string;
}

export type ViewMode = 'list' | 'board';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  image?: string; // base64 data URL
  timestamp: string;
  pageContext?: {
    pageId: string;
    pageTitle: string;
  };
}

// Der Zustand für einen EINZELNEN Benutzer
export interface LotionState {
  user: User;
  settings: Settings;
  classes: Class[];
  subjects: Subject[];
  pages: Page[];
  tasks: Task[];
  templates: Template[];
  comments: Comment[];
  chatHistory: ChatMessage[];
  chatUsage: {
    count: number;
    limit: number;
  };
  activeClassId: string | null;
  activeSubjectId: string | null;
  recentlyOpenedPageIds: string[];
  panels: {
    primarySidebar: boolean;
    taskPanel: boolean;
  };
  onlineUsers: OnlineUser[];
  isConnected: boolean;
}


// Die gesamte Struktur im localStorage
export interface StorageState {
    accounts: Account[];
    userData: Record<string, Omit<LotionState, 'user'>>; // Benutzerdaten, geschlüsselt nach Konto-ID (E-Mail)
    currentUser: string | null; // E-Mail des angemeldeten Benutzers
}


export interface LotionContextType extends LotionState {
  // Auth-Funktionen
  login: (email: string, password: string) => Promise<boolean>;
  signup: (firstName: string, lastName: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;

  // FIX: Add missing properties for ClassbookView.
  // Classbook data
  accounts: Account[];
  userData: Record<string, Omit<LotionState, 'user'>>;
  currentUser: string | null;

  // Alte Funktionen
  setActiveClassId: (id: string | null) => void;
  setActiveSubjectId: (id: string | null) => void;
  updateUser: (user: Partial<Pick<User, 'firstName' | 'lastName'>>) => void;
  toggleTheme: () => void;
  addClass: (name: string, color: string) => void;
  addSubject: (classId: string, name: string) => void;
  addPage: (subjectId: string, title: string, templateId?: string) => Page;
  updatePage: (pageId: string, updates: Partial<Page>) => void;
  deletePages: (pageIds: string[]) => void;
  restorePages: (pageIds: string[]) => void;
  permanentlyDeletePages: (pageIds: string[]) => void;
  emptyTrash: () => void;
  togglePagePin: (pageId: string) => void;
  addTask: (title: string, dueISO: string) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  updateSettings: (updates: Partial<Settings>) => void;
  togglePanel: (panel: 'primarySidebar' | 'taskPanel') => void;
  importData: (json: string) => boolean;
  exportData: () => string;
  addTemplate: (pageId: string) => void;
  addComment: (pageId: string, content: string, parentId?: string) => void;
  logOpenedPage: (pageId: string) => void;
  incrementChatUsage: () => void;
  increaseChatLimit: (amount: number) => void;
  addMessageToChatHistory: (message: ChatMessage) => void;
}