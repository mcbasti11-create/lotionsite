import { useState, useEffect, useCallback } from 'react';
import type {
  LotionState,
  Class,
  Subject,
  Page,
  Task,
  Settings,
  Template,
  Comment,
  ChatMessage,
  Account,
  OnlineUser
} from '../types';
import { apiService } from '../services/api';

const generateId = () => Math.random().toString(36).substring(2, 11);

const getEmptyState = (): Omit<LotionState, 'user'> => ({
  settings: { theme: 'dark', accentColor: '#3b82f6', fontFamily: 'font-sans', fontSize: 'text-base' },
  classes: [],
  subjects: [],
  pages: [],
  tasks: [],
  templates: [],
  comments: [],
  chatHistory: [],
  chatUsage: { count: 0, limit: 50 },
  activeClassId: null,
  activeSubjectId: null,
  recentlyOpenedPageIds: [],
  panels: { primarySidebar: true, taskPanel: true },
  onlineUsers: [],
  isConnected: false
});

export const useLotionStoreV2 = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<OnlineUser[]>([]);
  const [state, setState] = useState<LotionState>({
    user: { firstName: '', lastName: '', initials: '' },
    ...getEmptyState()
  });

  // Load data from server
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [data, users] = await Promise.all([
        apiService.getAllData(),
        apiService.getAllUsers()
      ]);
      
      setAllUsers(users);
      
      setState({
        user: {
          _id: data.user._id,
          email: data.user.email,
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          initials: data.user.initials
        },
        settings: data.settings,
        classes: data.classes,
        subjects: data.subjects,
        pages: data.pages,
        tasks: data.tasks,
        templates: data.templates,
        comments: [],
        chatHistory: [],
        chatUsage: { count: 0, limit: 50 },
        activeClassId: null,
        activeSubjectId: null,
        recentlyOpenedPageIds: [],
        panels: { primarySidebar: true, taskPanel: true },
        onlineUsers: [],
        isConnected: !!apiService.socket?.connected
      });

      setIsAuthenticated(true);
    } catch (error) {
      console.error('Failed to load data:', error);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Setup WebSocket listeners
  useEffect(() => {
    if (!apiService.socket) return;

    const socket = apiService.socket;

    socket.on('connect', () => {
      setState(s => ({ ...s, isConnected: true }));
    });

    socket.on('disconnect', () => {
      setState(s => ({ ...s, isConnected: false }));
    });

    socket.on('users:online', (users: OnlineUser[]) => {
      setState(s => ({ ...s, onlineUsers: users }));
      // Update the online status in allUsers
      setAllUsers(prevUsers => 
        prevUsers.map(user => ({
          ...user,
          isOnline: users.some(u => u._id === user._id)
        }))
      );
    });

    socket.on('class:created', (classData: Class) => {
      setState(s => ({ ...s, classes: [...s.classes, classData] }));
    });

    socket.on('subject:created', (subject: Subject) => {
      setState(s => ({ ...s, subjects: [...s.subjects, subject] }));
    });

    socket.on('page:created', (page: Page) => {
      setState(s => ({ ...s, pages: [...s.pages, page] }));
    });

    socket.on('page:updated', (page: Page) => {
      setState(s => ({
        ...s,
        pages: s.pages.map(p => p.id === page.id ? page : p)
      }));
    });

    socket.on('page:deleted', ({ id }: { id: string }) => {
      setState(s => ({
        ...s,
        pages: s.pages.filter(p => p.id !== id)
      }));
    });

    socket.on('task:created', (task: Task) => {
      setState(s => ({ ...s, tasks: [...s.tasks, task] }));
    });

    socket.on('task:updated', (task: Task) => {
      setState(s => ({
        ...s,
        tasks: s.tasks.map(t => t.id === task.id ? task : t)
      }));
    });

    socket.on('page:content:update', ({ pageId, content }: { pageId: string; content: string }) => {
      setState(s => ({
        ...s,
        pages: s.pages.map(p => p.id === pageId ? { ...p, content } : p)
      }));
    });

    socket.on('page:users', (activeUsers: any[]) => {
      // Handle active users update for current page
      console.log('Active users updated:', activeUsers);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('users:online');
      socket.off('class:created');
      socket.off('subject:created');
      socket.off('page:created');
      socket.off('page:updated');
      socket.off('page:deleted');
      socket.off('task:created');
      socket.off('task:updated');
      socket.off('page:content:update');
      socket.off('page:users');
    };
  }, [apiService.socket]);

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      apiService.connectSocket();
      loadData();
    } else {
      setIsLoading(false);
    }
  }, [loadData]);

  // Auth functions
  const signup = async (firstName: string, lastName: string, email: string, password: string): Promise<boolean> => {
    try {
      await apiService.signup(email, password, firstName, lastName);
      await loadData();
      return true;
    } catch (error: any) {
      alert(error.message || 'Signup failed');
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      await apiService.login(email, password);
      await loadData();
      return true;
    } catch (error: any) {
      alert(error.message || 'Login failed');
      return false;
    }
  };

  const logout = () => {
    apiService.logout();
    setIsAuthenticated(false);
    setState({
      user: { firstName: '', lastName: '', initials: '' },
      ...getEmptyState()
    });
  };

  // Class functions
  const addClass = async (name: string, color: string) => {
    try {
      await apiService.createClass(name, color);
    } catch (error) {
      console.error('Failed to add class:', error);
    }
  };

  const setActiveClassId = (id: string | null) => {
    setState(s => ({ ...s, activeClassId: id }));
  };

  // Subject functions
  const addSubject = async (classId: string, name: string) => {
    try {
      await apiService.createSubject(classId, name);
    } catch (error) {
      console.error('Failed to add subject:', error);
    }
  };

  const setActiveSubjectId = (id: string | null) => {
    setState(s => ({ ...s, activeSubjectId: id }));
  };

  // Page functions
  const addPage = async (subjectId: string, title: string, templateId?: string): Promise<Page> => {
    try {
      let content = '';
      if (templateId) {
        const template = state.templates.find(t => t.id === templateId);
        if (template) content = template.content;
      }
      
      const page = await apiService.createPage(subjectId, title, content);
      return page;
    } catch (error) {
      console.error('Failed to add page:', error);
      throw error;
    }
  };

  const updatePage = async (pageId: string, updates: Partial<Page>) => {
    try {
      await apiService.updatePage(pageId, updates);
      
      // Update local state immediately for better UX
      setState(s => ({
        ...s,
        pages: s.pages.map(p => p.id === pageId ? { ...p, ...updates } : p)
      }));
    } catch (error) {
      console.error('Failed to update page:', error);
    }
  };

  const deletePages = async (pageIds: string[]) => {
    try {
      for (const id of pageIds) {
        await apiService.deletePage(id);
      }
    } catch (error) {
      console.error('Failed to delete pages:', error);
    }
  };

  const restorePages = (pageIds: string[]) => {
    // Implementation for restore
    console.log('Restore pages:', pageIds);
  };

  const permanentlyDeletePages = (pageIds: string[]) => {
    // Implementation for permanent delete
    console.log('Permanently delete pages:', pageIds);
  };

  const emptyTrash = () => {
    // Implementation
    console.log('Empty trash');
  };

  const togglePagePin = async (pageId: string) => {
    const page = state.pages.find(p => p.id === pageId);
    if (page) {
      await updatePage(pageId, { pinned: !page.pinned });
    }
  };

  // Task functions
  const addTask = async (title: string, dueISO: string) => {
    try {
      await apiService.createTask(title, dueISO);
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      await apiService.updateTask(taskId, updates);
      
      // Update local state immediately
      setState(s => ({
        ...s,
        tasks: s.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
      }));
    } catch (error) {
      console.error('Failed to update task:', error);
    }
  };

  // Settings
  const updateSettings = async (updates: Partial<Settings>) => {
    try {
      const newSettings = await apiService.updateSettings(updates);
      setState(s => ({ ...s, settings: { ...s.settings, ...newSettings } }));
    } catch (error) {
      console.error('Failed to update settings:', error);
    }
  };

  const toggleTheme = () => {
    const newTheme = state.settings.theme === 'light' ? 'dark' : 'light';
    updateSettings({ theme: newTheme });
  };

  // Templates
  const addTemplate = async (pageId: string) => {
    const page = state.pages.find(p => p.id === pageId);
    if (page) {
      try {
        const template = await apiService.createTemplate(page.title, page.content);
        setState(s => ({ ...s, templates: [...s.templates, template] }));
      } catch (error) {
        console.error('Failed to add template:', error);
      }
    }
  };

  // User
  const updateUser = (updates: Partial<Pick<any, 'firstName' | 'lastName'>>) => {
    setState(s => ({
      ...s,
      user: {
        ...s.user,
        ...updates,
        initials: updates.firstName && updates.lastName
          ? `${updates.firstName[0]}${updates.lastName[0]}`.toUpperCase()
          : s.user.initials
      }
    }));
  };

  // Comments
  const addComment = (pageId: string, content: string, parentId?: string) => {
    const newComment: Comment = {
      id: generateId(),
      pageId,
      author: `${state.user.firstName} ${state.user.lastName}`,
      content,
      timestamp: new Date().toISOString(),
      parentId
    };

    setState(s => ({
      ...s,
      pages: s.pages.map(p =>
        p.id === pageId
          ? { ...p, comments: [...(p.comments || []), newComment] }
          : p
      )
    }));
  };

  // Chat
  const addMessageToChatHistory = (message: ChatMessage) => {
    setState(s => ({
      ...s,
      chatHistory: [...s.chatHistory, message]
    }));
  };

  const incrementChatUsage = () => {
    setState(s => ({
      ...s,
      chatUsage: { ...s.chatUsage, count: s.chatUsage.count + 1 }
    }));
  };

  const increaseChatLimit = (amount: number) => {
    setState(s => ({
      ...s,
      chatUsage: { ...s.chatUsage, limit: s.chatUsage.limit + amount }
    }));
  };

  // Panels
  const togglePanel = (panel: 'primarySidebar' | 'taskPanel') => {
    setState(s => ({
      ...s,
      panels: { ...s.panels, [panel]: !s.panels[panel] }
    }));
  };

  // Recent pages
  const logOpenedPage = (pageId: string) => {
    setState(s => {
      const filtered = s.recentlyOpenedPageIds.filter(id => id !== pageId);
      return {
        ...s,
        recentlyOpenedPageIds: [pageId, ...filtered].slice(0, 10)
      };
    });
  };

  // Import/Export
  const importData = (json: string): boolean => {
    try {
      const data = JSON.parse(json);
      console.log('Import data:', data);
      return true;
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  };

  const exportData = (): string => {
    return JSON.stringify(state, null, 2);
  };

  // Convert allUsers to accounts format for ClassbookView
  const accounts: Account[] = allUsers.map(user => ({
    id: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    password: '', // Not needed for display
    isOnline: user.isOnline
  }));

  return {
    ...state,
    isAuthenticated,
    isLoading,
    
    // Auth
    login,
    signup,
    logout,
    
    // User data for backward compatibility
    accounts,
    userData: {},
    currentUser: null,
    
    // Classes
    addClass,
    setActiveClassId,
    
    // Subjects
    addSubject,
    setActiveSubjectId,
    
    // Pages
    addPage,
    updatePage,
    deletePages,
    restorePages,
    permanentlyDeletePages,
    emptyTrash,
    togglePagePin,
    
    // Tasks
    addTask,
    updateTask,
    
    // Settings
    updateSettings,
    toggleTheme,
    
    // Templates
    addTemplate,
    
    // User
    updateUser,
    
    // Comments
    addComment,
    
    // Chat
    addMessageToChatHistory,
    incrementChatUsage,
    increaseChatLimit,
    
    // Panels
    togglePanel,
    
    // Recent pages
    logOpenedPage,
    
    // Import/Export
    importData,
    exportData
  };
};