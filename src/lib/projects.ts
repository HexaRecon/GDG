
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
  FieldValue,
} from "firebase/firestore";
import { initializeFirebase } from "@/firebase";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

/**
 * Always initialize Firestore at call-time (client-only).
 * This avoids SSR + auth token issues in Next.js.
 */
function getDb() {
  const { firebaseApp } = initializeFirebase();
  return getFirestore(firebaseApp);
}

/**
 * Fetch all projects for a specific user.
 */
export async function getProjects(userId?: string): Promise<Project[]> {
  if (!userId) return [];

  try {
    const db = getDb();
    const projectsCollection = collection(db, "projects");

    const q = query(
      projectsCollection,
      where("userId", "==", userId),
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
 * Fetch a single project by ID.
 */
export async function getProjectById(
  id: string,
  userId?: string
): Promise<Project | undefined> {
  if (!id || !userId) return undefined;

  try {
    const db = getDb();
    const ref = doc(db, "projects", id);
    const snap = await getDoc(ref);

    if (!snap.exists()) return undefined;

    const data = snap.data();
    if (data.userId !== userId) {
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
    const permissionError = new FirestorePermissionError({
      path: `projects/${id}`,
      operation: "get",
    });
    errorEmitter.emit("permission-error", permissionError);
    console.error("Error fetching project:", error);
    return undefined;
  }
}

/**
 * Save a new project.
 */
export async function saveProject(
  userId: string,
  projectData: Omit<Project, "id" | "createdAt" | "userId">
): Promise<Project> {
  if (!userId) throw new Error("User not authenticated");

  try {
    const db = getDb();
    const projectsCol = collection(db, "projects");

    const payload: Omit<Project, "id"> & {
      createdAt: FieldValue;
      userId: string;
    } = {
      ...projectData,
      userId,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(projectsCol, payload);

    return {
      id: docRef.id,
      ...projectData,
      userId,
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
