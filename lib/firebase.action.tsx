"use client";
import { GoogleAuthProvider, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, User } from "firebase/auth";
import { createContext, ReactNode, useEffect, useState, useContext } from "react";
import { auth, googleProvider } from "./firebaseConfig";

// Define the context type
interface FirebaseContextType {
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  googleAccessToken:string | null;
  userAccessToken:string | null;
  signInWithGoogle:()=>Promise<void>;
  loadingGoogle:boolean|false;
  errorGoogle:string | null;
}

// Set default values for the context (null initially)
const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

interface FirebaseProviderProps {
  children: ReactNode;
}

// FirebaseProvider component
export const FirebaseProvider = ({ children }: FirebaseProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [googleAccessToken, setGoogleAccessToken] = useState<string | null>(null);
  const [userAccessToken, setuserAccessToken] = useState<string | null>(null);
  const [loadingGoogle, setLoadingGoogle] = useState<boolean>(false);
  const [errorGoogle, setErrorGoogle] = useState<string | null>(null);


 

  // Function to handle sign in
  const signIn = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error("Error signing in:", error);
    }
  };
  // Function to give google provoider
  const signInWithGoogle = async () => {
    setLoadingGoogle(true);
    setErrorGoogle(null);
    try {
      // const result = await signInWithPopup(auth, googleProvider);
      // const token = await result.user.getIdToken();
      // const refreshToken = result.user.stsTokenManager.refreshToken;

      // setuserAccessToken(token);
      // setGoogleAccessToken(refreshToken);
      signInWithPopup(auth, googleProvider)
  .then((result) => {
    // This gives you a Google Access Token.
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential.accessToken;
    setGoogleAccessToken(token);
    // The signed-in user info.
    const user = result.user;
    // IdP data available using getAdditionalUserInfo(result)
    // ...
  }).catch((error) => {
    // Handle Errors here.
    const errorCode = error.code;
    const errorMessage = error.message;
    // The email of the user's account used.
    const email = error.customData.email;
    // The AuthCredential type that was used.
    const credential = GoogleAuthProvider.credentialFromError(error);
    // ...
  });
      
    
    } catch (error) {
      console.error("Error signing in with Google:", error);
      setErrorGoogle(error.message);
    } finally {
      setLoadingGoogle(false);
    }
  };

  // Function to handle sign out
  const logOut = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

   // Monitor authentication state
   useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async(firebaseUser) => {
        setUser(firebaseUser);
        if (firebaseUser) {
          const token = await firebaseUser.getIdToken();
          setuserAccessToken(token); // Store user access token
        } else {
          setuserAccessToken(null); // Clear token if no user
        }
      });
        
   
    return () => unsubscribe();
}, []);


  return (
    <FirebaseContext.Provider value={{ user, signIn, signOut: logOut,googleAccessToken,userAccessToken,signInWithGoogle,loadingGoogle,errorGoogle }} >
      {children}
    </FirebaseContext.Provider>
  );
};

// Custom hook to use FirebaseContext
export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error("useFirebase must be used within a FirebaseProvider");
  }
  return context;
};
