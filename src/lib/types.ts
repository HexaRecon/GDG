import { FieldValue } from 'firebase/firestore'

export interface User {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
}

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    createdAt: string | FieldValue;
    planType: 'Free' | 'Pro' | 'Enterprise';
}

export interface Project {
  id: string
  userId: string
  prompt: string
  blueprint?: string
  backendCode?: string
  frontendCode?: string
  devopsConfig?: string
  monitoringConfig?: string
  documentation?: string
  apiExplorerCode?: string
  createdAt: string;
  status: 'pending' | 'generated' | 'failed';
  error?: string;
}
