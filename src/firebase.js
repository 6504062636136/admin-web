// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAUixsTBw8pKpDJdkffRN0m2a5tUvzShTI",
  authDomain: "interactedu.firebaseapp.com",
  projectId: "interactedu",
  storageBucket: "interactedu.firebasestorage.app",
  messagingSenderId: "452675499298",
  appId: "1:452675499298:web:a94ff39da963de4373617b",
  measurementId: "G-7HLBZ0EYQQ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export default app;