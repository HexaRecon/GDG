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

// This should only be used in client-side components and functions.
function getFirebaseClient() {
  const { firebaseApp } = initializeFirebase();
  return {
    db: getFirestore(firebaseApp),
    auth: getAuth(firebaseApp),
  };
}

/**
 * Fetch all projects for the logged-in user.
 * This function is intended for client-side use.
 */
export async function getProjects(): Promise<Project[]> {
  try {
    const { db, auth } = getFirebaseClient();
    const user = auth.currentUser;

    if (!user) throw new Error("User not authenticated");

    const projectsCollection = collection(db, "projects");
    const q = query(
      projectsCollection,
      where("userId", "==", user.uid)
      // Removing orderBy to avoid needing a composite index.
      // orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);

    const projects = snapshot.docs.map((docSnap) => {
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
    
    // Sort on the client-side instead of in the query
    projects.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return projects;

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
 * Fetch a single project.
 * This function is intended for client-side use.
 */
export async function getProjectById(id: string): Promise<Project | undefined> {
  try {
    const { db, auth } = getFirebaseClient();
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
    if (error instanceof FirestorePermissionError) {
      errorEmitter.emit('permission-error', error);
    }
    return undefined;
  }
}

/**
 * Save a project. This can be called from server actions.
 */
export async function saveProject(
  userId: string,
  projectData: Omit<Project, "id" | "createdAt" | "userId">
): Promise<Project> {
  // IMPORTANT: This function does not use client-side auth.
  // It relies on the userId passed from the server action.
  const { db } = getFirebaseClient();

  const payload = {
    ...projectData,
    userId: userId,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, "projects"), payload);

    return {
      id: docRef.id,
      ...projectData,
      userId: userId,
      createdAt: new Date().toISOString(),
    } as Project;
  } catch (error) {
    // We re-throw the original error to be handled by the server action
    throw error;
  }
}
