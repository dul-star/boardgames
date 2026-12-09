// 파이어베이스 묶음: 앱(안드로이드)에서만 쓴다
import {initializeApp} from 'firebase/app';
import {getAuth,signInAnonymously,onAuthStateChanged,connectAuthEmulator} from 'firebase/auth';
import {initializeFirestore,doc,getDoc,setDoc,updateDoc,deleteDoc,collection,query,where,orderBy,limit,getDocs,onSnapshot,runTransaction,serverTimestamp,arrayUnion,connectFirestoreEmulator,increment} from 'firebase/firestore';
window.FBX={initializeApp,getAuth,signInAnonymously,onAuthStateChanged,connectAuthEmulator,initializeFirestore,doc,getDoc,setDoc,updateDoc,deleteDoc,collection,query,where,orderBy,limit,getDocs,onSnapshot,runTransaction,serverTimestamp,arrayUnion,connectFirestoreEmulator,increment};
