// Firebase Configuration
// Student Club Manager - Firebase Setup

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Set to false to use real Firebase (credentials are configured below)
// Set to true to use demo mode with localStorage
export const DEMO_MODE = false;

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC9Sp4B7cu8F6b0-BZceogQC3UkGb0OCgY",
  authDomain: "student-club-manager-21fd6.firebaseapp.com",
  projectId: "student-club-manager-21fd6",
  storageBucket: "student-club-manager-21fd6.firebasestorage.app",
  messagingSenderId: "739897834002",
  appId: "1:739897834002:web:b05c9005b1a6254e9f76cb",
  measurementId: "G-2B4810HP25"
};

// Instructions to complete Firebase setup:
// 1. Go to Firebase Console > Authentication > Sign-in method
// 2. Enable Email/Password authentication
// 3. Go to Firestore Database and create database in test mode

let app = null;
let auth = null;
let db = null;

if (!DEMO_MODE) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { auth, db };
export default app;
