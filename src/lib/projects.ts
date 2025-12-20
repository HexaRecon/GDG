"use client";

import type { Project } from "./types";
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  query,
  where,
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
    const { db, auth } = getFirebaseClient();
    const user = auth.currentUser;

    if (!user) {
      console.error("User not authenticated");
      return [];
    };

    const projectsCollection = collection(db, "projects");
    const q = query(
      projectsCollection,
      where("userId", "==", user.uid)
    );

    const snapshot = await getDocs(q).catch((error) => {
      console.error("Error fetching projects:", error);
      // Emit a permission error if that's the cause, but don't crash the app
      if (error.code === 'permission-denied' || error.code === 'failed-precondition') {
          const permissionError = new FirestorePermissionError({
            path: "projects",
            operation: "list",
          });
          errorEmitter.emit("permission-error", permissionError);
      }
      return null;
    });

    if (!snapshot) {
      return [];
    }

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
    
    // Sort projects by creation date, descending on the client
    projects.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return projects;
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
