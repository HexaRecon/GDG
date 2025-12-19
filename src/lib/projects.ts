
"use client";

import type { Project } from "./types";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { initializeFirebase } from "@/firebase";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

function getFirebase() {
  const { firebaseApp } = initializeFirebase();
  return {
    db: getFirestore(firebaseApp),
    auth: getAuth(firebaseApp),
  };
}

/**
 * Fetch all projects for the logged-in user
 */
export async function getProjects(): Promise<Project[]> {
  try {
    const { db, auth } = getFirebase();
    const user = auth.currentUser;

    if (!user) throw new Error("User not authenticated");

    const q = query(
      collection(db, "projects"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        createdAt:
          data.createdAt instanceof Timestamp
            ? data.createdAt.toDate().toISOString()
            : data.createdAt,
      } as Project;
    });
  } catch (error) {
    const permissionError = new FirestorePermissionError({
      path: "projects",
      operation: "list",
    });
    errorEmitter.emit("permission-error", permissionError);
    console.error("Error fetching projects:", error);
    return [];
  }
}

/**
 * Fetch a single project
 */
export async function getProjectById(id: string): Promise<Project | undefined> {
  try {
    const { db, auth } = getFirebase();
    const user = auth.currentUser;

    if (!user) throw new Error("User not authenticated");

    const ref = doc(db, "projects", id);
    const snap = await getDoc(ref);

    if (!snap.exists()) return undefined;

    const data = snap.data();
    if (data.userId !== user.uid) {
      throw new FirestorePermissionError({
        path: `projects/${id}`,
        operation: "get",
      });
    }

    return {
      id: snap.id,
      ...data,
      createdAt:
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : data.createdAt,
    } as Project;
  } catch (error) {
    console.error("Error fetching project:", error);
    return undefined;
  }
}

/**
 * Save a project
 */
export async function saveProject(
  projectData: Omit<Project, "id" | "createdAt" | "userId">
): Promise<Project> {
  try {
    const { db, auth } = getFirebase();
    const user = auth.currentUser;

    if (!user) throw new Error("User not authenticated");

    const payload = {
      ...projectData,
      userId: user.uid,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, "projects"), payload);

    return {
      id: docRef.id,
      ...projectData,
      userId: user.uid,
      createdAt: new Date().toISOString(),
    } as Project;
  } catch (error) {
    const permissionError = new FirestorePermissionError({
      path: "projects",
      operation: "create",
    });
    errorEmitter.emit("permission-error", permissionError);
    console.error("Error saving project:", error);
    throw error;
  }
}
