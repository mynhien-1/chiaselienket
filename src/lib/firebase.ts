/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Configured from the user's newly initialized Firebase project
const firebaseConfig = {
  apiKey: "AIzaSyCXrZAMKlNr839wIQ9vl8W4damRoMlaURQ",
  authDomain: "elienket.firebaseapp.com",
  projectId: "elienket",
  storageBucket: "elienket.firebasestorage.app",
  messagingSenderId: "441652667295",
  appId: "1:441652667295:web:f4a2b87743cbc8afa013aa"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
