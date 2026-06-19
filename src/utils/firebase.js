/**
 * SERVO Firebase Configuration
 * Initializes Firebase app and Firestore.
 * No auth — uses device ID for anonymous identity.
 */

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBhldzos9ge-JevbpAZSCgkuHumEz6uYW8",
  authDomain: "servo-food-rescue.firebaseapp.com",
  databaseURL: "https://servo-food-rescue-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "servo-food-rescue",
  storageBucket: "servo-food-rescue.firebasestorage.app",
  messagingSenderId: "250821843621",
  appId: "1:250821843621:web:bce726b8c70d2999c84b4c",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
