export interface User {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
}

export interface Project {
  id: string
  userId: string
  prompt: string
  blueprint: string
  backendCode: string
  frontendCode: string
  devopsConfig: string
  monitoringConfig: string
  documentation: string
  apiExplorerCode: string
  createdAt: string
}
