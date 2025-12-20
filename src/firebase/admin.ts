import * as admin from 'firebase-admin'
import type { Project } from '@/lib/types'
import { Timestamp } from 'firebase-admin/firestore'

// This function safely initializes the Firebase Admin SDK.
// It relies on Application Default Credentials for authentication.
function initializeAdmin() {
  // Ensure the app is only initialized once.
  if (admin.apps.length > 0) {
    return admin.app()
  }

  try {
    // With no arguments, initializeApp() uses Application Default Credentials.
    return admin.initializeApp();
  } catch (error: any) {
    console.error('Firebase Admin Initialization Error:', error.message)
    // In a server environment, if initialization fails, it's a critical error.
    // We should throw to prevent the app from running in a broken state.
    throw new Error(`Firebase Admin SDK initialization failed: ${error.message}`);
  }
}

// Initialize the app. This will throw if it fails.
initializeAdmin()

// Export a guaranteed-to-be-initialized firestore instance.
export const db = admin.firestore()

/**
 * Fetch a single project using the Admin SDK.
 * This function is intended for server-side use.
 */
export async function getProjectById(id: string): Promise<Project | undefined> {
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
