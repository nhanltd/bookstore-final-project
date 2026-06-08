import axios from 'axios';
import { getAuthHeader } from './api';

const BASE_URL = 'http://localhost:5001/auth';

const MOCK_USERS = [
  { userId: 1, username: 'admin', fullName: 'Nguyen Tri Admin', role: 'Admin', email: 'admin@bookstore.com', lastLogin: new Date().toISOString() },
  { userId: 2, username: 'manager', fullName: 'Tran Van Manager', role: 'Manager', email: 'manager@bookstore.com', lastLogin: new Date().toISOString() },
  { userId: 3, username: 'cashier', fullName: 'Le Thi Cashier', role: 'Cashier', email: 'cashier@bookstore.com', lastLogin: new Date().toISOString() },
  { userId: 4, username: 'clerk', fullName: 'Pham Van Clerk', role: 'Clerk', email: 'clerk@bookstore.com', lastLogin: new Date().toISOString() }
];

export const AuthService = {
  login: async (username: string, password: string) => {
    try {
      const response = await axios.post(`${BASE_URL}/login`, { username, password });
      return response.data;
    } catch (err) {
      console.warn('AuthService offline, using mock authentication fallback.');
      const found = MOCK_USERS.find(u => u.username === username);
      if (found && password === 'password123') {
        return {
          token: 'mock-jwt-token-hsu-final-project',
          user: found
        };
      }
      throw new Error('Invalid username or password (mock fallback: use password123)');
    }
  },

  logout: async () => {
    try {
      const response = await axios.post(`${BASE_URL}/logout`);
      return response.data;
    } catch {
      return { message: 'Logged out successfully' };
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/me`, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch {
      const saved = localStorage.getItem('user');
      if (saved) return JSON.parse(saved);
      throw new Error('No user session found');
    }
  },

  getUsers: async () => {
    try {
      const response = await axios.get(`${BASE_URL}/users`, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch {
      const saved = localStorage.getItem('mock_users');
      if (saved) return JSON.parse(saved);
      localStorage.setItem('mock_users', JSON.stringify(MOCK_USERS));
      return MOCK_USERS;
    }
  },

  createUser: async (user: any) => {
    try {
      const response = await axios.post(`${BASE_URL}/users`, user, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch {
      const list = JSON.parse(localStorage.getItem('mock_users') || JSON.stringify(MOCK_USERS));
      if (list.some((u: any) => u.username === user.username)) {
        throw new Error('Username already exists');
      }
      const newUser = {
        userId: Date.now(),
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        email: user.email,
        lastLogin: null
      };
      list.push(newUser);
      localStorage.setItem('mock_users', JSON.stringify(list));
      return { message: 'User created successfully', userId: newUser.userId };
    }
  },

  deleteUser: async (userId: number) => {
    try {
      const response = await axios.delete(`${BASE_URL}/users/${userId}`, {
        headers: getAuthHeader()
      });
      return response.data;
    } catch {
      let list = JSON.parse(localStorage.getItem('mock_users') || JSON.stringify(MOCK_USERS));
      list = list.filter((u: any) => u.userId !== userId);
      localStorage.setItem('mock_users', JSON.stringify(list));
      return { message: 'User deleted successfully' };
    }
  }
};
