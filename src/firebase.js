import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyBeZ92SqzQDOjPWsdi6L2bK-7GZDyjJB40',
  authDomain: 'uht-cimory.firebaseapp.com',
  projectId: 'uht-cimory',
  storageBucket: 'uht-cimory.firebasestorage.app',
  messagingSenderId: '178826749419',
  appId: '1:178826749419:web:da2fbf9c4bd92ce44225ae',
  measurementId: 'G-8L2T9GZJW1'
};

const app = initializeApp(firebaseConfig);

isSupported()
  .then((supported) => {
    if (supported) getAnalytics(app);
  })
  .catch(() => {
    // Analytics is optional and can be unavailable in restricted contexts.
  });

