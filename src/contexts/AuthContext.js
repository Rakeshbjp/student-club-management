import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEMO_MODE, auth } from '../config/firebase';
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

// Demo mode helper functions
const DEMO_USERS_KEY = 'clubmanager_users';
const DEMO_CURRENT_USER_KEY = 'clubmanager_current_user';

function getDemoUsers() {
  const users = localStorage.getItem(DEMO_USERS_KEY);
  return users ? JSON.parse(users) : [];
}

function saveDemoUsers(users) {
  localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
}

function getDemoCurrentUser() {
  const user = localStorage.getItem(DEMO_CURRENT_USER_KEY);
  return user ? JSON.parse(user) : null;
}

function saveDemoCurrentUser(user) {
  if (user) {
    localStorage.setItem(DEMO_CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(DEMO_CURRENT_USER_KEY);
  }
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Demo mode: Register new user
  async function demoRegister(email, password, displayName) {
    const users = getDemoUsers();
    
    // Check if email already exists
    if (users.find(u => u.email === email)) {
      const error = new Error('Email already in use');
      error.code = 'auth/email-already-in-use';
      throw error;
    }

    const newUser = {
      uid: 'demo_' + Date.now(),
      email,
      displayName,
      createdAt: new Date().toISOString()
    };

    users.push({ ...newUser, password });
    saveDemoUsers(users);
    saveDemoCurrentUser(newUser);
    setCurrentUser(newUser);
    
    return { user: newUser };
  }

  // Demo mode: Login user
  async function demoLogin(email, password) {
    const users = getDemoUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      const error = new Error('Invalid credentials');
      error.code = 'auth/invalid-credentials';
      throw error;
    }

    const { password: _, ...userWithoutPassword } = user;
    saveDemoCurrentUser(userWithoutPassword);
    setCurrentUser(userWithoutPassword);
    
    return { user: userWithoutPassword };
  }

  // Demo mode: Logout user
  async function demoLogout() {
    saveDemoCurrentUser(null);
    setCurrentUser(null);
  }

  // Firebase mode: Register new user
  async function firebaseRegister(email, password, displayName) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
    return userCredential;
  }

  // Firebase mode: Login user
  function firebaseLogin(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // Firebase mode: Logout user
  function firebaseLogout() {
    return signOut(auth);
  }

  // Select the appropriate functions based on mode
  const register = DEMO_MODE ? demoRegister : firebaseRegister;
  const login = DEMO_MODE ? demoLogin : firebaseLogin;
  const logout = DEMO_MODE ? demoLogout : firebaseLogout;

  useEffect(() => {
    if (DEMO_MODE) {
      // Demo mode: Check localStorage for current user
      const user = getDemoCurrentUser();
      setCurrentUser(user);
      setLoading(false);
    } else {
      // Firebase mode: Listen for auth state changes
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        setCurrentUser(user);
        setLoading(false);
      });
      return unsubscribe;
    }
  }, []);

  const value = {
    currentUser,
    register,
    login,
    logout,
    loading,
    isDemo: DEMO_MODE
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
