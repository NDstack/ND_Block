import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

export const firebaseConfig = {
    apiKey: "AIzaSyDR0bs4EDAN8nGb8jARApQnC1zM1Sj4b5s",
    authDomain: "academiadb-2b0b6.firebaseapp.com",
    databaseURL: "https://academiadb-2b0b6-default-rtdb.firebaseio.com",
    projectId: "academiadb-2b0b6",
    storageBucket: "academiadb-2b0b6.firebasestorage.app",
    messagingSenderId: "371318880689",
    appId: "1:371318880689:web:351804bd8d985a428aa590",    
  };

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);