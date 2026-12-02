import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Unsubscribe,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const CLASSROOM_SCOPES: readonly string[] = [
  'https://www.googleapis.com/auth/classroom.addons.student',
  'https://www.googleapis.com/auth/classroom.addons.teacher',
  'https://www.googleapis.com/auth/classroom.announcements',
  'https://www.googleapis.com/auth/classroom.announcements.readonly',
  'https://www.googleapis.com/auth/classroom.courses',
  'https://www.googleapis.com/auth/classroom.courses.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.me',
  'https://www.googleapis.com/auth/classroom.coursework.me.readonly',
  'https://www.googleapis.com/auth/classroom.coursework.students',
  'https://www.googleapis.com/auth/classroom.coursework.students.readonly',
  'https://www.googleapis.com/auth/classroom.courseworkmaterials',
  'https://www.googleapis.com/auth/classroom.courseworkmaterials.readonly',
  'https://www.googleapis.com/auth/classroom.guardianlinks.me.readonly',
  'https://www.googleapis.com/auth/classroom.guardianlinks.students',
  'https://www.googleapis.com/auth/classroom.guardianlinks.students.readonly',
  'https://www.googleapis.com/auth/classroom.profile.emails',
  'https://www.googleapis.com/auth/classroom.profile.photos',
  'https://www.googleapis.com/auth/classroom.push-notifications',
  'https://www.googleapis.com/auth/classroom.rosters',
  'https://www.googleapis.com/auth/classroom.rosters.readonly',
  'https://www.googleapis.com/auth/classroom.student-submissions.me.readonly',
  'https://www.googleapis.com/auth/classroom.student-submissions.students.readonly',
  'https://www.googleapis.com/auth/classroom.topics',
  'https://www.googleapis.com/auth/classroom.topics.readonly',
];

export const MEET_SCOPES: readonly string[] = [
  'https://www.googleapis.com/auth/meetings.space.created',
  'https://www.googleapis.com/auth/meetings.space.readonly',
  'https://www.googleapis.com/auth/meetings.space.settings',
];

// Standard Firebase Auth Google provider for student sign-in (no restricted Classroom scopes)
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Dedicated Google Workspace / Classroom provider (only used when explicitly connecting Classroom)
export const classroomProvider = new GoogleAuthProvider();
classroomProvider.setCustomParameters({ prompt: 'select_account' });
for (const scope of CLASSROOM_SCOPES) {
  classroomProvider.addScope(scope);
}

// Dedicated Google Meet provider (only used when connecting Google Meet study calls)
export const meetProvider = new GoogleAuthProvider();
meetProvider.setCustomParameters({ prompt: 'select_account' });
for (const scope of MEET_SCOPES) {
  meetProvider.addScope(scope);
}

// Strict in-memory OAuth access token caches (never stored in localStorage/sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;
const tokenListeners = new Set<(token: string | null) => void>();

let isSigningInMeet = false;
let cachedMeetAccessToken: string | null = null;
const meetTokenListeners = new Set<(token: string | null) => void>();

function setCachedAccessToken(token: string | null) {
  cachedAccessToken = token;
  tokenListeners.forEach((listener) => listener(token));
}

function setCachedMeetAccessToken(token: string | null) {
  cachedMeetAccessToken = token;
  meetTokenListeners.forEach((listener) => listener(token));
}

// Automatically clear in-memory access tokens whenever the user signs out
onAuthStateChanged(auth, (user) => {
  if (!user) {
    setCachedAccessToken(null);
    setCachedMeetAccessToken(null);
  }
});

export function initWorkspaceAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
): Unsubscribe {
  const unsubAuth = onAuthStateChanged(auth, (user) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        setCachedAccessToken(null);
        onAuthFailure?.();
      }
    } else {
      setCachedAccessToken(null);
      onAuthFailure?.();
    }
  });

  const tokenListener = (token: string | null) => {
    const user = auth.currentUser;
    if (user && token) {
      onAuthSuccess?.(user, token);
    } else if (!isSigningIn) {
      onAuthFailure?.();
    }
  };
  tokenListeners.add(tokenListener);

  return () => {
    unsubAuth();
    tokenListeners.delete(tokenListener);
  };
}

export function initMeetAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
): Unsubscribe {
  const unsubAuth = onAuthStateChanged(auth, (user) => {
    if (user) {
      if (cachedMeetAccessToken) {
        onAuthSuccess?.(user, cachedMeetAccessToken);
      } else if (!isSigningInMeet) {
        setCachedMeetAccessToken(null);
        onAuthFailure?.();
      }
    } else {
      setCachedMeetAccessToken(null);
      onAuthFailure?.();
    }
  });

  const tokenListener = (token: string | null) => {
    const user = auth.currentUser;
    if (user && token) {
      onAuthSuccess?.(user, token);
    } else if (!isSigningInMeet) {
      onAuthFailure?.();
    }
  };
  meetTokenListeners.add(tokenListener);

  return () => {
    unsubAuth();
    meetTokenListeners.delete(tokenListener);
  };
}

export async function signInWithGoogleWorkspace(): Promise<{
  user: User;
  accessToken: string | null;
}> {
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, classroomProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken ?? null;
    setCachedAccessToken(token);
    return { user: result.user, accessToken: token };
  } finally {
    isSigningIn = false;
  }
}

export async function signInWithGoogleMeet(): Promise<{
  user: User;
  accessToken: string | null;
}> {
  isSigningInMeet = true;
  try {
    const result = await signInWithPopup(auth, meetProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken ?? null;
    setCachedMeetAccessToken(token);
    return { user: result.user, accessToken: token };
  } finally {
    isSigningInMeet = false;
  }
}

export async function getWorkspaceAccessToken(): Promise<string | null> {
  return cachedAccessToken;
}

export async function getMeetAccessToken(): Promise<string | null> {
  return cachedMeetAccessToken;
}

export function clearWorkspaceAccessToken(): void {
  setCachedAccessToken(null);
}

export function clearMeetAccessToken(): void {
  setCachedMeetAccessToken(null);
}

export async function signOutWorkspace(): Promise<void> {
  await signOut(auth);
  setCachedAccessToken(null);
  setCachedMeetAccessToken(null);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();
