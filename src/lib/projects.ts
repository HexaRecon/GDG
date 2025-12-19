
import type { Project } from './types';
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
} from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

// Firestore initialization
let db: ReturnType<typeof getFirestore> | undefined;
try {
  db = getFirestore(initializeFirebase().firebaseApp);
} catch (e) {
  console.error(
    'Firestore could not be initialized. This may be expected during server-side rendering build time.'
  );
}

/**
 * Fetch all projects for a specific user, ordered by creation date descending.
 */
export async function getProjects(userId?: string): Promise<Project[]> {
  if (!db || !userId) return [];

  try {
    const projectsCollection = collection(db, 'projects');
    const q = query(
      projectsCollection,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const projectSnapshot = await getDocs(q);
    return projectSnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt:
          data.createdAt instanceof Timestamp
            ? data.createdAt.toDate().toISOString()
            : data.createdAt,
      } as Project;
    });
  } catch (error) {
    const permissionError = new FirestorePermissionError({
      path: 'projects',
      operation: 'list',
    });
    errorEmitter.emit('permission-error', permissionError);
    console.error('Error fetching projects:', error);
    return [];
  }
}

/**
 * Fetch a single project by its document ID.
 */
export async function getProjectById(
  id: string,
  userId?: string
): Promise<Project | undefined> {
  if (!db || !userId) return undefined;

  try {
    const projectDocRef = doc(db, 'projects', id);
    const projectDoc = await getDoc(projectDocRef);

    if (projectDoc.exists()) {
      const data = projectDoc.data();
      if (data.userId !== userId) {
        // User is not authorized to read this project
        throw new FirestorePermissionError({
          path: `projects/${id}`,
          operation: 'get',
        });
      }

      return {
        id: projectDoc.id,
        ...data,
        createdAt:
          data.createdAt instanceof Timestamp
            ? data.createdAt.toDate().toISOString()
            : data.createdAt,
      } as Project;
    }
    return undefined;
  } catch (error) {
    if (!(error instanceof FirestorePermissionError)) {
      const permissionError = new FirestorePermissionError({
        path: `projects/${id}`,
        operation: 'get',
      });
      errorEmitter.emit('permission-error', permissionError);
    }
    console.error('Error fetching project by ID:', error);
    return undefined;
  }
}

/**
 * Save a new project for the current user.
 */
export async function saveProject(
  userId: string,
  projectData: Omit<Project, 'id' | 'createdAt' | 'userId'>
): Promise<Project> {
  if (!db) throw new Error('Firestore not initialized');

  const projectsCol = collection(db, 'projects');

  const dataWithTimestamp: Omit<Project, 'id'> & { createdAt: FieldValue; userId: string } = {
    ...projectData,
    createdAt: serverTimestamp(),
    userId,
  };

  try {
    const docRef = await addDoc(projectsCol, dataWithTimestamp);
    return {
      id: docRef.id,
      ...projectData,
      userId,
      createdAt: new Date().toISOString(),
    } as Project;
  } catch (error) {
    const permissionError = new FirestorePermissionError({
      path: 'projects',
      operation: 'create',
      requestResourceData: dataWithTimestamp,
    });
    errorEmitter.emit('permission-error', permissionError);
    console.error('Error saving project:', error);
    throw error;
  }
}
