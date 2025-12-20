import * as admin from 'firebase-admin'
import type { Project } from '@/lib/types'
import { Timestamp } from 'firebase-admin/firestore'

// This function safely initializes the Firebase Admin SDK.
function initializeAdmin() {
  if (admin.apps.length > 0) {
    return admin.app()
  }

  const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  if (!serviceAccountKey) {
    // Only log this error if we are in a server-side environment where it's expected.
    if (typeof window === 'undefined') {
        console.error(
        'Firebase Admin initialization failed: FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.'
        )
    }
    return null
  }

  try {
    const serviceAccount = JSON.parse(serviceAccountKey)
    return admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    })
  } catch (error: any) {
    console.error('Firebase Admin Initialization Error:', error.message)
    return null
  }
}

// Initialize the app
const adminApp = initializeAdmin()

// Safely export the firestore instance
export const db = adminApp ? admin.firestore() : (null as unknown as admin.firestore.Firestore);
if (!db) {
    if (typeof window === 'undefined') {
        console.warn("Firestore is not available. Server-side database operations will fail.");
    }
}


/**
 * Fetch a single project using the Admin SDK.
 * This function is intended for server-side use.
 */
export async function getProjectById(id: string): Promise<Project | undefined> {
  if (!db) {
    console.error("Cannot get project: Firestore is not initialized.");
    return undefined;
  }
  const ref = db.collection('projects').doc(id)
  const snap = await ref.get()

  if (!snap.exists) {
    return undefined
  }

  const data = snap.data() as Omit<Project, 'id' | 'createdAt'> & {
    createdAt: Timestamp
  }

  // Note: We are not checking user ID here because this is an admin context.
  // Security should be enforced by ensuring this function is only called from
  // server-side code paths where the user has already been authorized.

  return {
    id: snap.id,
    ...data,
    createdAt: data.createdAt.toDate().toISOString(),
  } as Project
}
