// Import the functions you need from the SDKs you need
import { getApps, initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCatSgHf3OIWNO1N_B9x4iYd3c81liF47g",
  authDomain: "interior-ai-e3455.firebaseapp.com",
  projectId: "interior-ai-e3455",
  storageBucket: "interior-ai-e3455.firebasestorage.app",
  messagingSenderId: "977864626002",
  appId: "1:977864626002:web:5db4738998f081b27d748b",
};

// Initialize Firebase
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const storage = getStorage(app);
