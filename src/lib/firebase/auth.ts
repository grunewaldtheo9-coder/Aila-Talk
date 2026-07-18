"use client";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "./client";
import type { UserProfile } from "@/types";

function defaultSettings(): UserProfile["settings"] {
  return {
    theme: "dark",
    notifications: {
      messages: true,
      mentions: true,
      friendRequests: true,
      serverInvites: true,
      meetingReminders: true,
    },
    privacy: {
      allowDMsFromServerMembers: true,
      allowFriendRequests: true,
      showOnlineStatus: true,
    },
  };
}

async function createUserProfileDocument(user: User, username: string) {
  const profile: Omit<UserProfile, "createdAt" | "updatedAt"> & {
    createdAt: unknown;
    updatedAt: unknown;
  } = {
    uid: user.uid,
    username,
    displayName: user.displayName ?? username,
    email: user.email ?? "",
    avatarUrl: user.photoURL ?? null,
    status: "online",
    bio: "",
    emailVerified: user.emailVerified,
    settings: defaultSettings(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(doc(db, "users", user.uid), profile, { merge: true });
}

export async function registerWithEmail(
  email: string,
  password: string,
  username: string
) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: username });
  await sendEmailVerification(credential.user);
  await createUserProfileDocument(credential.user, username);
  return credential.user;
}

export async function loginWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function loginWithGoogle() {
  const credential = await signInWithPopup(auth, googleProvider);
  const username =
    credential.user.displayName?.replace(/\s+/g, "").toLowerCase() ??
    credential.user.uid.slice(0, 8);
  await createUserProfileDocument(credential.user, username);
  return credential.user;
}

export async function logout() {
  await firebaseSignOut(auth);
}

export async function resendVerificationEmail(user: User) {
  await sendEmailVerification(user);
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}
