"use client";

import { isSupported, getAnalytics } from "firebase/analytics";
import { firebaseApp } from "./client";

let initialized = false;

export function initAnalytics() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  isSupported()
    .then((supported) => {
      if (supported && process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID) {
        getAnalytics(firebaseApp);
      }
    })
    .catch(() => {});
}
