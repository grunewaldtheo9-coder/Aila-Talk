import { collection } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export const usersCol = () => collection(db, "users");
export const serversCol = () => collection(db, "servers");
export const categoriesCol = (serverId: string) => collection(db, "servers", serverId, "categories");
export const channelsCol = (serverId: string) => collection(db, "servers", serverId, "channels");
export const rolesCol = (serverId: string) => collection(db, "servers", serverId, "roles");
export const membersCol = (serverId: string) => collection(db, "servers", serverId, "members");
export const friendRequestsCol = () => collection(db, "friendRequests");
export const notificationsCol = (uid: string) => collection(db, "users", uid, "notifications");
export const meetingsCol = () => collection(db, "meetings");
export const aiHistoryCol = (uid: string) => collection(db, "users", uid, "aiHistory");
export const dmThreadsCol = () => collection(db, "dmThreads");
