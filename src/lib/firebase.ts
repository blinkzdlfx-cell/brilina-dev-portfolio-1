import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  deleteObject,
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
  type FirebaseStorage,
} from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

export function isFirebaseClientConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.storageBucket &&
      firebaseConfig.appId
  );
}

export function getMissingFirebaseClientKeys(): string[] {
  const missing: string[] = [];
  if (!firebaseConfig.apiKey) missing.push('VITE_FIREBASE_API_KEY');
  if (!firebaseConfig.authDomain) missing.push('VITE_FIREBASE_AUTH_DOMAIN');
  if (!firebaseConfig.projectId) missing.push('VITE_FIREBASE_PROJECT_ID');
  if (!firebaseConfig.storageBucket) missing.push('VITE_FIREBASE_STORAGE_BUCKET');
  if (!firebaseConfig.appId) missing.push('VITE_FIREBASE_APP_ID');
  return missing;
}

let cachedApp: FirebaseApp | null = null;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseClientConfigured()) return null;
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  return app ? getAuth(app) : null;
}

export function getFirebaseStorage(): FirebaseStorage | null {
  const app = getFirebaseApp();
  return app ? getStorage(app) : null;
}

export async function signInFirebaseAdmin(email: string, password: string): Promise<User> {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error('Administrator sign-in is temporarily unavailable. Please try again later.');
  }
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const tokenResult = await credential.user.getIdTokenResult(true);

  if (!credential.user.emailVerified) {
    await sendEmailVerification(credential.user);
    await signOut(auth);
    throw new Error(
      'Your email address is not verified yet. A verification email has been sent; verify your address before signing in.'
    );
  }

  if (tokenResult.claims.admin !== true) {
    await signOut(auth);
    throw new Error(
      'This account is not authorized to access the administrator area.'
    );
  }

  return credential.user;
}

export async function sendFirebasePasswordReset(email: string): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) {
    throw new Error('Administrator sign-in is temporarily unavailable. Please try again later.');
  }
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutFirebaseAdmin(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  await signOut(auth);
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/svg+xml',
  'application/pdf',
]);

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

function readNaturalImageDimensions(
  file: File
): Promise<{ width: number | null; height: number | null }> {
  if (!file.type.startsWith('image/')) {
    return Promise.resolve({ width: null, height: null });
  }
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || null;
      const height = img.naturalHeight || null;
      URL.revokeObjectURL(objectUrl);
      resolve({ width, height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({ width: null, height: null });
    };
    img.src = objectUrl;
  });
}

export interface UploadedOriginalMedia {
  storagePath: string;
  downloadUrl: string;
  fileName: string;
  originalFileName: string;
  mimeType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  visibility: 'public' | 'private';
}

/**
 * Uploads the untouched original File directly to Firebase Storage without
 * destructive compression, resizing, or format re-encoding.
 */
export async function uploadOriginalPortfolioFile(
  file: File,
  visibility: 'public' | 'private',
  onProgress?: (percent: number) => void
): Promise<UploadedOriginalMedia> {
  const storage = getFirebaseStorage();
  if (!storage) {
    throw new Error('Firebase Storage is not configured yet.');
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error(
      'Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF, SVG, and PDF.'
    );
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error('File size must be greater than 0 bytes and at most 25 MB.');
  }

  const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storageFileName = `${Date.now()}-${sanitizedName}`;
  const storagePath = `portfolio/${visibility}/${storageFileName}`;
  const storageRef = ref(storage, storagePath);

  const dimensions = await readNaturalImageDimensions(file);

  await new Promise<void>((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
      customMetadata: {
        originalFileName: file.name,
      },
    });

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100));
        }
      },
      (error) => reject(error),
      () => resolve()
    );
  });

  const downloadUrl = await getDownloadURL(storageRef);

  return {
    storagePath,
    downloadUrl,
    fileName: storageFileName,
    originalFileName: file.name,
    mimeType: file.type,
    fileSize: file.size,
    width: dimensions.width,
    height: dimensions.height,
    visibility,
  };
}

export async function deleteFirebaseStorageFile(storagePath: string): Promise<void> {
  const storage = getFirebaseStorage();
  if (!storage) {
    throw new Error('Firebase Storage is not configured yet.');
  }
  await deleteObject(ref(storage, storagePath));
}
