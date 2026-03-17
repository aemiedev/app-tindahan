import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyAo3k9Kb3r6iXOd3PQPmHn0w7HYsEtB2UE",
  authDomain: "sar-sari-inventory-app.firebaseapp.com",
  projectId: "sar-sari-inventory-app",
  storageBucket: "sar-sari-inventory-app.firebasestorage.app",
  messagingSenderId: "870874032466",
  appId: "1:870874032466:web:75934518c231c487c5328b"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export default app;


