import * as admin from 'firebase-admin'
import type { Project } from '@/lib/types'
import { Timestamp } from 'firebase-admin/firestore'

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    })
  } catch (e: any) {
    console.error('Firebase Admin Initialization Error', e.stack)
  }
}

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
