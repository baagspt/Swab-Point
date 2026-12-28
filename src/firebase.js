import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';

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
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

const ready = (async () => {
  if (!auth.currentUser) await signInAnonymously(auth);
  return true;
})();

async function getAllPhotos() {
  await ready;
  const snapshot = await getDocs(collection(db, 'realPhotos'));
  const photos = {};
  snapshot.forEach((item) => {
    photos[item.id] = item.data();
  });
  return photos;
}

async function getPhotoDocument(itemId) {
  await ready;
  const snapshot = await getDoc(doc(db, 'realPhotos', itemId));
  return snapshot.exists() ? snapshot.data() : { urls: [], paths: [] };
}

async function uploadPhoto(itemId, file) {
  await ready;
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `realPhotos/${itemId}/${Date.now()}-${safeName}`;
    const fileRef = ref(storage, path);
    await uploadBytes(fileRef, file, { contentType: file.type || 'image/jpeg' });
    const url = await getDownloadURL(fileRef);
    const current = await getPhotoDocument(itemId);
    const urls = [...(current.urls || []), url];
    const paths = [...(current.paths || []), path];
    await setDoc(doc(db, 'realPhotos', itemId), { urls, paths, updatedAt: new Date() });
    return { url, path };
  } catch (error) {
    const details = [
      error?.code,
      error?.customData?.serverResponse,
      error?.message
    ].filter(Boolean).join(' | ');
    console.error('Firebase photo upload failed', error);
    throw new Error(details || 'Gagal mengunggah foto ke Firebase.');
  }
}

async function deletePhoto(itemId, index) {
  await ready;
  const current = await getPhotoDocument(itemId);
  const urls = [...(current.urls || [])];
  const paths = [...(current.paths || [])];
  const path = paths[index];
  if (path) await deleteObject(ref(storage, path)).catch(() => {});
  urls.splice(index, 1);
  paths.splice(index, 1);
  if (urls.length) {
    await setDoc(doc(db, 'realPhotos', itemId), { urls, paths, updatedAt: new Date() });
  } else {
    await deleteDoc(doc(db, 'realPhotos', itemId));
  }
}

window.swabFirebaseReady = ready;
window.swabFirebase = { getAllPhotos, getPhotoDocument, uploadPhoto, deletePhoto };

isSupported()
  .then((supported) => {
    if (supported) getAnalytics(app);
  })
  .catch(() => {
    // Analytics is optional and can be unavailable in restricted contexts.
  });

