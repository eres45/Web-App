import React, { createContext, useContext, useReducer, useEffect } from 'react';
import Cookies from 'js-cookie';
import { authAPI, apiRequest } from '../services/api';

// Initial state
const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null
};

// Action types
const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  LOGIN_SUCCESS: 'LOGIN_SUCCESS',
  LOGOUT: 'LOGOUT',
  SET_ERROR: 'SET_ERROR',
  UPDATE_USER: 'UPDATE_USER',
  CLEAR_ERROR: 'CLEAR_ERROR'
};

// Reducer
const authReducer = (state, action) => {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };
    
    case AUTH_ACTIONS.LOGIN_SUCCESS:
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: true,
        isLoading: false,
        error: null
      };
    
    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      };
    
    case AUTH_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        isLoading: false
      };
    
    case AUTH_ACTIONS.UPDATE_USER:
      return {
        ...state,
        user: { ...state.user, ...action.payload }
      };
    
    case AUTH_ACTIONS.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };
    
    default:
      return state;
  }
};

// Create context
const AuthContext = createContext();

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Check if user is authenticated on app start
  useEffect(() => {
    const checkAuth = async () => {
      const token = Cookies.get('token');
      
      if (!token) {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false });
        return;
      }

      try {
        const response = await apiRequest(() => authAPI.getMe(), { showLoading: false });
        dispatch({ 
          type: AUTH_ACTIONS.LOGIN_SUCCESS, 
          payload: { user: response.data.user } 
        });
      } catch (error) {
        // Token is invalid, remove it
        Cookies.remove('token');
        dispatch({ type: AUTH_ACTIONS.LOGOUT });
      }
    };

    checkAuth();
  }, []);

  // Guest login function
  const guestLogin = () => {
    console.log('🎭 Guest login initiated');
    console.log('📊 Current auth state:', state);
    
    const guestUser = {
      id: 'guest-user-demo',
      name: 'Guest User',
      email: 'guest@demo.com',
      avatar: 'https://ui-avatars.com/api/?name=Guest+User&background=3b82f6&color=ffffff',
      bio: 'Welcome to the demo! This is a guest account showcasing the application features.',
      role: 'guest',
      lastLogin: new Date(),
      createdAt: new Date()
    };

    // Store demo tasks in localStorage for guest user
    const demoTasks = [
      {
        _id: 'demo-task-1',
        title: 'Welcome to TaskFlow!',
        description: 'This is a demo task showing the task management features. You can edit, delete, or mark tasks as complete.',
        status: 'pending',
        priority: 'high',
        category: 'demo',
        tags: ['welcome', 'demo', 'tutorial'],
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        user: 'guest-user-demo',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'demo-task-2',
        title: 'Explore Dashboard Features',
        description: 'Check out the search and filter functionality, task statistics, and user profile section.',
        status: 'in-progress',
        priority: 'medium',
        category: 'demo',
        tags: ['features', 'dashboard'],
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        user: 'guest-user-demo',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        _id: 'demo-task-3',
        title: 'Test CRUD Operations',
        description: 'Try creating, updating, and deleting tasks to see the full functionality.',
        status: 'completed',
        priority: 'low',
        category: 'testing',
        tags: ['crud', 'testing'],
        dueDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        user: 'guest-user-demo',
        createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()
      }
    ];
    
    localStorage.setItem('guestTasks', JSON.stringify(demoTasks));

    // Store fake token
    Cookies.set('token', 'guest-demo-token-' + Date.now(), { 
      expires: 1,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    dispatch({ 
      type: AUTH_ACTIONS.LOGIN_SUCCESS, 
      payload: { user: guestUser } 
    });

    console.log('🎉 Guest login successful');
    return Promise.resolve({ data: { user: guestUser } });
  };

  // Login function
  const login = async (credentials) => {
    console.log('🚀 Frontend login attempt:', credentials);
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      console.log('📡 Making API request...');
      const response = await apiRequest(
        () => authAPI.login(credentials),
        { showLoading: false, showSuccess: true, successMessage: 'Login successful!' }
      );

      console.log('✅ Login API response:', response);

      // Store token in cookies
      Cookies.set('token', response.data.token, { 
        expires: 1, // 1 day
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
      });

      console.log('🍪 Token stored in cookies');

      dispatch({ 
        type: AUTH_ACTIONS.LOGIN_SUCCESS, 
        payload: { user: response.data.user } 
      });

      console.log('🎉 Login successful, state updated');
      return response;
    } catch (error) {
      console.error('💥 Login error:', error);
      dispatch({ 
        type: AUTH_ACTIONS.SET_ERROR, 
        payload: error.response?.data?.message || 'Login failed' 
      });
      throw error;
    }
  };

  // Register function
  const register = async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true });
      dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });

      const response = await apiRequest(
        () => authAPI.register(userData),
        { showLoading: false, showSuccess: true, successMessage: 'Registration successful!' }
      );

      // Store token in cookies
      Cookies.set('token', response.data.token, { 
        expires: 1,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
      });

      dispatch({ 
        type: AUTH_ACTIONS.LOGIN_SUCCESS, 
        payload: { user: response.data.user } 
      });

      return response;
    } catch (error) {
      dispatch({ 
        type: AUTH_ACTIONS.SET_ERROR, 
        payload: error.response?.data?.message || 'Registration failed' 
      });
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await apiRequest(
        () => authAPI.logout(),
        { showLoading: false, showSuccess: true, successMessage: 'Logout successful!' }
      );
    } catch (error) {
      // Even if logout API fails, we still want to clear local auth
      console.error('Logout API error:', error);
    } finally {
      // Clear token and update state
      Cookies.remove('token');
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
    }
  };

  // Update user profile
  const updateUser = (userData) => {
    dispatch({ type: AUTH_ACTIONS.UPDATE_USER, payload: userData });
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Context value
  const value = {
    ...state,
    login,
    guestLogin,
    register,
    logout,
    updateUser,
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
