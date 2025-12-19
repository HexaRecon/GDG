'use client';
import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  type Auth,
  type User,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp,
  onSnapshot,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useFirebaseApp } from '../provider';
import type { UserProfile } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, pass: string, displayName: string) => Promise<void>;
  login: (email: string, pass: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (data: Partial<UserProfile>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const app = useFirebaseApp();
  const auth = getAuth(app);
  const firestore = getFirestore(app);

  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // Force refresh of user token to get latest claims / profile
        await user.getIdToken(true);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    if (user) {
      const userDocRef = doc(firestore, 'users', user.uid);
      const unsubscribe = onSnapshot(userDocRef, (doc) => {
        if (doc.exists()) {
          setUserProfile(doc.data() as UserProfile);
        } else {
          // This might happen briefly if the doc creation is slow
          setUserProfile(null);
        }
      });
      return () => unsubscribe();
    } else {
      setUserProfile(null);
    }
  }, [user, firestore]);

  const signUp = async (email: string, pass: string, displayName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const firebaseUser = userCredential.user;
    
    // This updates the auth user object
    await updateProfile(firebaseUser, { displayName });

    const userDocRef = doc(firestore, 'users', firebaseUser.uid);
    const newUserProfile: UserProfile = {
      uid: firebaseUser.uid,
      email,
      displayName,
      createdAt: new Date().toISOString(),
      planType: 'Free',
    };
    // This creates the firestore user profile
    await setDoc(userDocRef, newUserProfile);
    
    // This makes sure the local user object is also updated
    setUser({ ...firebaseUser, displayName });
  };
  
  const login = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const firebaseUser = result.user;

    const userDocRef = doc(firestore, 'users', firebaseUser.uid);
    const newUserProfile: UserProfile = {
      uid: firebaseUser.uid,
      email: firebaseUser.email!,
      displayName: firebaseUser.displayName!,
      createdAt: new Date().toISOString(),
      planType: 'Free',
    };
    // use set with merge to create or update
    await setDoc(userDocRef, newUserProfile, { merge: true });
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateUserProfile = async (data: Partial<UserProfile>) => {
    if (!user) throw new Error('You must be logged in to update your profile.');
    
    const userDocRef = doc(firestore, 'users', user.uid);
    await updateDoc(userDocRef, data);

    if (data.displayName) {
        await updateProfile(user, { displayName: data.displayName });
        // Force a refresh of the user to get the new displayName
        setUser({ ...user, displayName: data.displayName });
    }
  };


  return (
    <AuthContext.Provider
      value={{ user, userProfile, loading, signUp, login, loginWithGoogle, logout, updateUserProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
