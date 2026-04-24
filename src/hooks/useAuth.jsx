import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        // Don't block — resolve auth immediately, fetch user data in background
        setLoading(false);
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          } else {
            // Auto-create user doc if it doesn't exist (e.g. Google sign-in edge case)
            const newUser = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName || 'MediVault User',
              role: 'patient',
              createdAt: new Date().toISOString(),
              submissions: [],
              reviews: []
            };
            await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
            setUserData(newUser);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      } else {
        setUser(null);
        setUserData(null);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const signup = async (email, password, displayName, role = 'patient') => {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    const newUser = {
      uid: res.user.uid,
      email,
      displayName,
      role,
      createdAt: new Date().toISOString(),
      submissions: [],
      reviews: []
    };
    await setDoc(doc(db, 'users', res.user.uid), newUser);
    setUserData(newUser);
    return res;
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const logout = () => {
    setUserData(null);
    return signOut(auth);
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const res = await signInWithPopup(auth, provider);
    const userDoc = await getDoc(doc(db, 'users', res.user.uid));
    
    if (!userDoc.exists()) {
      const newUser = {
        uid: res.user.uid,
        email: res.user.email,
        displayName: res.user.displayName,
        role: 'patient',
        createdAt: new Date().toISOString(),
        submissions: [],
        reviews: []
      };
      await setDoc(doc(db, 'users', res.user.uid), newUser);
      setUserData(newUser);
    } else {
      setUserData(userDoc.data());
    }
    return res;
  };

  const value = {
    user,
    userData,
    setUserData,
    loading,
    signup,
    login,
    logout,
    signInWithGoogle
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
