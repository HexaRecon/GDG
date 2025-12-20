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
  updateDoc,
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
      // NOTE: A compound query with orderBy requires a composite index in Firestore.
      // To avoid a permission error if the index is missing, we sort on the client.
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
    
    // Sort projects by creation date, descending
    projects.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return projects;

  } catch (error) {
    if ((error as any).code === 'permission-denied' || (error as any).code === 'failed-precondition') {
        const permissionError = new FirestorePermissionError({
          path: "projects",
          operation: "list",
        });
        errorEmitter.emit("permission-error", permissionError);
        throw permissionError;
    }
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
      errorEmitter.emit('permission-error', new FirestorePermissionError({
        path: `projects/${id}`,
        operation: "get",
      }));
      return undefined;
    }

    return {
      id: snap.id,
      ...data,
      createdAt:
        data.createdAt instanceof Timestamp
          ? data.createdAt.toDate().toISOString()
          : data.createdAt,
    } as Project;
  } catch (error: any) {
     if (error.code === 'permission-denied' || error.code === 'failed-precondition') {
        const permissionError = new FirestorePermissionError({
          path: `projects/${id}`,
          operation: "get",
        });
        errorEmitter.emit("permission-error", permissionError);
        throw permissionError;
    }
    console.error("Error fetching project:", error);
    return undefined;
  }
}

type ProjectCreationData = {
    prompt: string;
    status: 'pending';
}

/**
 * Save a new project with initial data.
 */
export async function saveProject(
  userId: string,
  projectData: ProjectCreationData
): Promise<{id: string}> {
  const { db } = getFirebaseClient();

  const payload = {
    ...projectData,
    userId: userId,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, "projects"), payload);
    return { id: docRef.id };
  } catch (error) {
    if ((error as any).code === 'permission-denied' || (error as any).code === 'failed-precondition') {
        const permissionError = new FirestorePermissionError({
          path: "projects",
          operation: "create",
          requestResourceData: payload,
        });
        errorEmitter.emit("permission-error", permissionError);
        throw permissionError;
    }
    console.error("Error saving new project:", error);
    throw error;
  }
}


/**
 * Update an existing project document.
 */
export async function updateProject(
    projectId: string,
    data: Partial<Project>
): Promise<void> {
    const { db } = getFirebaseClient();
    const projectRef = doc(db, 'projects', projectId);
    
    try {
        await updateDoc(projectRef, data);
    } catch(error) {
        if ((error as any).code === 'permission-denied' || (error as any).code === 'failed-precondition') {
            const permissionError = new FirestorePermissionError({
              path: `projects/${projectId}`,
              operation: "update",
              requestResourceData: data,
            });
            errorEmitter.emit("permission-error", permissionError);
            throw permissionError;
        }
        console.error("Error updating project:", error);
        throw error;
    }
}
