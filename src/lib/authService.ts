import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";
import type { User, UserRole, CreateUserInput } from "@/types";
import { COLLECTIONS } from "@/config/constants";

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});

// ============================================
// Auth State Observer
// ============================================

export function onAuthChange(
  callback: (user: FirebaseUser | null) => void
): () => void {
  return onAuthStateChanged(auth, callback);
}

export function getCurrentFirebaseUser(): FirebaseUser | null {
  return auth.currentUser;
}

// ============================================
// Email/Password Auth
// ============================================

export async function signUp(
  email: string,
  password: string,
  displayName: string,
  role: UserRole = "student"
): Promise<User> {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  // Update Firebase profile
  await updateProfile(credential.user, { displayName });

  // Send email verification
  await sendEmailVerification(credential.user);

  // Create user document in Firestore
  const user = await createUserDocument(credential.user, displayName, role);

  return user;
}

export async function signIn(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const user = await getUserDocument(credential.user.uid);

  if (!user) {
    throw new Error("User document not found");
  }

  if (user.blocked) {
    await firebaseSignOut(auth);
    throw new Error("Your account has been blocked. Please contact support.");
  }

  // Update last login
  await updateLastLogin(credential.user.uid);

  return user;
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function resendVerificationEmail(): Promise<void> {
  const user = auth.currentUser;
  if (user) {
    await sendEmailVerification(user);
  }
}

// ============================================
// Google OAuth
// ============================================

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);

  // Check if user document exists
  let user = await getUserDocument(credential.user.uid);

  if (!user) {
    // Create new user document for Google sign-in
    user = await createUserDocument(
      credential.user,
      credential.user.displayName || "User",
      "student"
    );
  } else if (user.blocked) {
    await firebaseSignOut(auth);
    throw new Error("Your account has been blocked. Please contact support.");
  }

  await updateLastLogin(credential.user.uid);

  return user;
}

// ============================================
// User Document Management
// ============================================

async function createUserDocument(
  firebaseUser: FirebaseUser,
  displayName: string,
  role: UserRole
): Promise<User> {
  const userRef = doc(db, COLLECTIONS.USERS, firebaseUser.uid);

  const userData: CreateUserInput = {
    role,
    email: firebaseUser.email!,
    displayName,
    ...(firebaseUser.photoURL && { avatarUrl: firebaseUser.photoURL }),
    blocked: false,
    flags: {
      emailVerified: firebaseUser.emailVerified,
      canCreateCourse: role === "teacher" || role === "admin",
      canReview: true,
      canMessage: true,
    },
  };

  await setDoc(userRef, {
    ...userData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });

  return {
    id: firebaseUser.uid,
    ...userData,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export async function getUserDocument(userId: string): Promise<User | null> {
  const userRef = doc(db, COLLECTIONS.USERS, userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    return null;
  }

  return {
    id: userSnap.id,
    ...userSnap.data(),
  } as User;
}

async function updateLastLogin(userId: string): Promise<void> {
  const userRef = doc(db, COLLECTIONS.USERS, userId);
  await setDoc(userRef, { lastLoginAt: serverTimestamp() }, { merge: true });
}

// ============================================
// Profile Management
// ============================================

export async function updateUserProfile(
  userId: string,
  updates: Partial<User>
): Promise<void> {
  const userRef = doc(db, COLLECTIONS.USERS, userId);

  // Update Firebase Auth profile if display name or avatar changed
  const currentUser = auth.currentUser;
  if (currentUser && currentUser.uid === userId) {
    const authUpdates: { displayName?: string; photoURL?: string } = {};

    if (updates.displayName) {
      authUpdates.displayName = updates.displayName;
    }
    if (updates.avatarUrl) {
      authUpdates.photoURL = updates.avatarUrl;
    }

    if (Object.keys(authUpdates).length > 0) {
      await updateProfile(currentUser, authUpdates);
    }
  }

  // Update Firestore document - exclude id and createdAt from updates
  const updateData = { ...updates } as Partial<User>;
  delete updateData.id;
  delete (updateData as Record<string, unknown>).createdAt;
  await setDoc(
    userRef,
    {
      ...updateData,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
