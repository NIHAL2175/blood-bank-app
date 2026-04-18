import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDRvxex_x8zMgG5NO3Tt1YTVU9-i09Z8_c",
  authDomain: "blood-bank-app-d8336.firebaseapp.com",
  projectId: "blood-bank-app-d8336",
  storageBucket: "blood-bank-app-d8336.firebasestorage.app",
  messagingSenderId: "757401482500",
  appId: "1:757401482500:web:92851ba500e638bd5c4c51"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;