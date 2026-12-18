import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyAKnyrZfaoIpDTJl461WXKHrZ1HZCYX3B8',
  authDomain: 'agronomy-project-3fcb6.firebaseapp.com',
  projectId: 'agronomy-project-3fcb6',
  storageBucket: 'agronomy-project-3fcb6.firebasestorage.app',
  messagingSenderId: '767278568018',
  appId: '1:767278568018:web:cf67171209c3357334058b',
  measurementId: 'G-4TYLWCSK0K',
}

export const ADMIN_EMAIL = 'jasmonicacid@gmail.com'

export function isAdminUser(user) {
  if (!user || !user.email) return false
  return user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

export const db = getFirestore(app)
