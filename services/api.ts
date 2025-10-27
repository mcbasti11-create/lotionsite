import { io, Socket } from 'socket.io-client';
import type { Class, Subject, Page, Task, Settings, Template } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

class ApiService {
  private token: string | null = null;
  public socket: Socket | null = null;

  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('token');
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  private getHeaders() {
    return {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` })
    };
  }

  // Auth
  async signup(email: string, password: string, firstName: string, lastName: string) {
    const response = await fetch(`${API_URL}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, firstName, lastName })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Signup failed');
    }

    const data = await response.json();
    this.setToken(data.token);
    this.connectSocket();
    return data;
  }

  async login(email: string, password: string) {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Login failed');
    }

    const data = await response.json();
    this.setToken(data.token);
    this.connectSocket();
    return data;
  }

  logout() {
    this.clearToken();
  }

  // WebSocket connection
  connectSocket() {
    if (this.socket?.connected) return;

    this.socket = io(API_URL, {
      auth: { token: this.token }
    });

    this.socket.on('connect', () => {
      console.log('✅ Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('❌ Disconnected from server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });
  }

  // Data fetching
  async getAllData() {
    const response = await fetch(`${API_URL}/api/data`, {
      headers: this.getHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch data');
    }

    return await response.json();
  }

  async getAllUsers() {
    const response = await fetch(`${API_URL}/api/users`, {
      headers: this.getHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }

    return await response.json();
  }

  async getOnlineUsers() {
    const response = await fetch(`${API_URL}/api/users/online`, {
      headers: this.getHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to fetch online users');
    }

    return await response.json();
  }

  // Classes
  async createClass(name: string, color: string) {
    const response = await fetch(`${API_URL}/api/classes`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ name, color })
    });

    if (!response.ok) {
      throw new Error('Failed to create class');
    }

    return await response.json();
  }

  // Subjects
  async createSubject(classId: string, name: string) {
    const response = await fetch(`${API_URL}/api/subjects`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ classId, name })
    });

    if (!response.ok) {
      throw new Error('Failed to create subject');
    }

    return await response.json();
  }

  // Pages
  async createPage(subjectId: string, title: string, content?: string) {
    const response = await fetch(`${API_URL}/api/pages`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ subjectId, title, content })
    });

    if (!response.ok) {
      throw new Error('Failed to create page');
    }

    return await response.json();
  }

  async updatePage(pageId: string, updates: Partial<Page>) {
    const response = await fetch(`${API_URL}/api/pages/${pageId}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(updates)
    });

    if (!response.ok) {
      throw new Error('Failed to update page');
    }

    return await response.json();
  }

  async deletePage(pageId: string) {
    const response = await fetch(`${API_URL}/api/pages/${pageId}`, {
      method: 'DELETE',
      headers: this.getHeaders()
    });

    if (!response.ok) {
      throw new Error('Failed to delete page');
    }

    return await response.json();
  }

  // Tasks
  async createTask(title: string, dueISO: string) {
    const response = await fetch(`${API_URL}/api/tasks`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ title, dueISO })
    });

    if (!response.ok) {
      throw new Error('Failed to create task');
    }

    return await response.json();
  }

  async updateTask(taskId: string, updates: Partial<Task>) {
    const response = await fetch(`${API_URL}/api/tasks/${taskId}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(updates)
    });

    if (!response.ok) {
      throw new Error('Failed to update task');
    }

    return await response.json();
  }

  // Settings
  async updateSettings(updates: Partial<Settings>) {
    const response = await fetch(`${API_URL}/api/settings`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(updates)
    });

    if (!response.ok) {
      throw new Error('Failed to update settings');
    }

    return await response.json();
  }

  // Templates
  async createTemplate(name: string, content: string) {
    const response = await fetch(`${API_URL}/api/templates`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ name, content })
    });

    if (!response.ok) {
      throw new Error('Failed to create template');
    }

    return await response.json();
  }

  // Real-time collaboration
  joinPage(pageId: string) {
    this.socket?.emit('page:join', pageId);
  }

  leavePage(pageId: string) {
    this.socket?.emit('page:leave', pageId);
  }

  updatePageContent(pageId: string, content: string, cursorPosition?: { line: number; column: number }) {
    this.socket?.emit('page:content', { pageId, content, cursorPosition });
  }

  updateCursor(pageId: string, position: { line: number; column: number }) {
    this.socket?.emit('cursor:move', { pageId, position });
  }
}

export const apiService = new ApiService();