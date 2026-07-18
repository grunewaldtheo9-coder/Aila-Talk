import { NextRequest } from "next/server";
import { verifyIdToken } from "@/lib/firebase/admin";

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
  }
}

/** Verifies the Firebase ID token sent as `Authorization: Bearer <token>` and returns the decoded claims. */
export async function requireUser(request: NextRequest) {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new UnauthorizedError();

  try {
    return await verifyIdToken(token);
  } catch {
    throw new UnauthorizedError();
  }
}
