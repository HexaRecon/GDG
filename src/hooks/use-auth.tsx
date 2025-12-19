'use client'

import type { User } from '@/lib/types'
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, pass: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const mockUser: User = {
  uid: '12345',
  email: 'user@genesis.ai',
  displayName: 'Alex Turing',
  photoURL: 'https://i.pravatar.cc/150?u=a042581f4e29026704d',
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Simulate checking for a logged-in user in localStorage
    const storedUser = localStorage.getItem('genesis-user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setLoading(false)
  }, [])

  const login = async (email: string, pass: string) => {
    setLoading(true)
    console.log('Mock login with:', email, pass)
    await new Promise((resolve) => setTimeout(resolve, 500))
    localStorage.setItem('genesis-user', JSON.stringify(mockUser))
    setUser(mockUser)
    setLoading(false)
  }

  const loginWithGoogle = async () => {
    setLoading(true)
    console.log('Mock login with Google')
    await new Promise((resolve) => setTimeout(resolve, 500))
    localStorage.setItem('genesis-user', JSON.stringify(mockUser))
    setUser(mockUser)
    setLoading(false)
  }

  const logout = async () => {
    setLoading(true)
    console.log('Mock logout')
    await new Promise((resolve) => setTimeout(resolve, 500))
    localStorage.removeItem('genesis-user')
    setUser(null)
    setLoading(false)
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, loginWithGoogle, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
