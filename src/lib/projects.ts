import type { Project } from './types'
import { getFirestore, collection, getDocs, doc, getDoc, addDoc, serverTimestamp, query, where, orderBy, Timestamp, FieldValue } from 'firebase/firestore'
import { initializeFirebase } from '@/firebase'
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

// This file can be imported on both server and client.
// We guard against Firestore initialization errors during build.
let db: any;
try {
  db = getFirestore(initializeFirebase().firebaseApp);
} catch (e) {
  console.error("Firestore could not be initialized. This may be expected during server-side rendering build time.");
}


export async function getProjects(userId?: string): Promise<Project[]> {
    if (!db || !userId) {
      return [];
    }
    
    try {
      const projectsCollection = collection(db, 'projects');
      const q = query(
        projectsCollection, 
        where('userId', '==', userId), 
        orderBy('createdAt', 'desc')
      );
      
      const projectSnapshot = await getDocs(q);
      const projectList = projectSnapshot.docs.map(doc => {
          const data = doc.data();
          return { 
              id: doc.id, 
              ...data,
              // Convert Firestore Timestamp to string
              createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt
          } as Project
      });
      return projectList;
    } catch(error) {
        const permissionError = new FirestorePermissionError({
          path: `projects`,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        return [];
    }
}

export async function getProjectById(id: string): Promise<Project | undefined> {
    if (!db) return undefined;
    try {
        const projectDocRef = doc(db, 'projects', id);
        const projectDoc = await getDoc(projectDocRef);
        if (projectDoc.exists()) {
            const data = projectDoc.data();
            return { 
                id: projectDoc.id, 
                ...data,
                createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt
            } as Project;
        }
        return undefined;
    } catch(error) {
        const permissionError = new FirestorePermissionError({
            path: `projects/${id}`,
            operation: 'get',
        });
        errorEmitter.emit('permission-error', permissionError);
        return undefined;
    }
}

export async function saveProject(
  projectData: Omit<Project, 'id' | 'createdAt'>
): Promise<Project> {
  if (!db) throw new Error("Firestore not initialized");

  const projectsCol = collection(db, 'projects');
  
  const dataWithTimestamp: Omit<Project, 'id'> & { createdAt: FieldValue } = {
    ...projectData,
    createdAt: serverTimestamp(),
  };
  
  const docRef = await addDoc(projectsCol, dataWithTimestamp).catch((serverError) => {
      const permissionError = new FirestorePermissionError({
          path: `projects`,
          operation: 'create',
          requestResourceData: dataWithTimestamp
      });
      errorEmitter.emit('permission-error', permissionError);
      // Re-throw the error to be caught by the calling function
      throw serverError;
  });


  return {
    id: docRef.id,
    ...projectData,
    createdAt: new Date().toISOString(), // Return ISO string for immediate use
  };
}
