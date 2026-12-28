import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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
  path: string | null,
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

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export interface UserCloudProfile {
  ownerId: string;
  displayName: string;
  email: string;
  photoURL?: string;
  referralCode: string;
  vipLevel: number;
  rechargeBalance: number;
  productIncome: number;
  spinEarnings: number;
  teamIncome: number;
}

function sanitizeIdPart(raw: string, fallback: string, maxLen: number): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLen);
}

export async function loadOrCreateUserCloudProfile(
  user: User,
  defaults: {
    vipLevel: number;
    rechargeBalance: number;
    productIncome: number;
    spinEarnings: number;
    teamIncome: number;
    referralCode: string;
  },
): Promise<UserCloudProfile | null> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserCloudProfile;
    }

    if (!user.email || !user.emailVerified) {
      return null;
    }

    const displayName = (user.displayName || user.email.split('@')[0] || 'Member').slice(0, 80);
    const referralCode = sanitizeIdPart(
      defaults.referralCode || user.uid.slice(0, 8),
      'MEMBER',
      32,
    );
    const photoURL = (user.photoURL || '').slice(0, 500);

    const payload: Record<string, unknown> = {
      ownerId: user.uid,
      displayName,
      email: user.email.slice(0, 160),
      referralCode,
      vipLevel: Math.min(4, Math.max(0, Math.round(defaults.vipLevel))),
      rechargeBalance: Math.max(0, Number(defaults.rechargeBalance.toFixed(2))),
      productIncome: Math.max(0, Number(defaults.productIncome.toFixed(2))),
      spinEarnings: Math.max(0, Number(defaults.spinEarnings.toFixed(2))),
      teamIncome: Math.max(0, Number(defaults.teamIncome.toFixed(2))),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoURL) {
      payload.photoURL = photoURL;
    }

    await setDoc(ref, payload);
    return {
      ownerId: user.uid,
      displayName,
      email: user.email,
      photoURL: photoURL || undefined,
      referralCode,
      vipLevel: payload.vipLevel as number,
      rechargeBalance: payload.rechargeBalance as number,
      productIncome: payload.productIncome as number,
      spinEarnings: payload.spinEarnings as number,
      teamIncome: payload.teamIncome as number,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserCloudWallet(
  user: User,
  patch: {
    displayName: string;
    photoURL?: string;
    vipLevel: number;
    rechargeBalance: number;
    productIncome: number;
    spinEarnings: number;
    teamIncome: number;
  },
): Promise<void> {
  if (!user.emailVerified) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const updatePayload: Record<string, unknown> = {
      displayName: (patch.displayName || 'Member').slice(0, 80),
      vipLevel: Math.min(4, Math.max(0, Math.round(patch.vipLevel))),
      rechargeBalance: Math.min(10000000, Math.max(0, Number(patch.rechargeBalance.toFixed(2)))),
      productIncome: Math.min(10000000, Math.max(0, Number(patch.productIncome.toFixed(2)))),
      spinEarnings: Math.min(10000000, Math.max(0, Number(patch.spinEarnings.toFixed(2)))),
      teamIncome: Math.min(10000000, Math.max(0, Number(patch.teamIncome.toFixed(2)))),
      updatedAt: serverTimestamp(),
    };
    if (patch.photoURL) {
      updatePayload.photoURL = patch.photoURL.slice(0, 500);
    }
    await updateDoc(ref, updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
