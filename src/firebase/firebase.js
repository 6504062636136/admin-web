import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
    apiKey: "AIzaSyAUixsTBw8pKpDJdkffRN0m2a5tUvzShTI",
    authDomain: "interactedu.firebaseapp.com",
    projectId: "interactedu",
    storageBucket: "interactedu.firebasestorage.app",
    messagingSenderId: "452675499298",
    appId: "1:452675499298:web:a94ff39da963de4373617b",
    measurementId: "G-7HLBZ0EYQQ"
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

export { app, storage };