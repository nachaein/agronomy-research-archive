import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Firebase Web App Config (Public client identifiers; security is enforced by Firestore Rules)
const firebaseConfig = {
  apiKey: 'AIzaSyAKnyrZfaoIpDTJl461WXKHrZ1HZCYX3B8',
  authDomain: 'agronomy-project-3fcb6.firebaseapp.com',
  projectId: 'agronomy-project-3fcb6',
  storageBucket: 'agronomy-project-3fcb6.firebasestorage.app',
  messagingSenderId: '767278568018',
  appId: '1:767278568018:web:cf67171209c3357334058b',
  measurementId: 'G-4TYLWCSK0K',
}

export const PRIMARY_ADMIN_EMAIL = 'jasmonicacid@gmail.com'
export const ADMIN_EMAIL = PRIMARY_ADMIN_EMAIL

export function isPrimaryAdmin(user) {
  if (!user || !user.email) return false
  return user.email.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()
}

export function resolveUserRole(user, memberRecord) {
  if (!user || !user.email) return 'visitor'
  if (isPrimaryAdmin(user)) return 'admin'
  if (memberRecord && memberRecord.active === true) {
    if (memberRecord.role === 'admin') return 'admin'
    if (memberRecord.role === 'member') return 'member'
  }
  return 'visitor'
}

export const ROLE_META = {
  admin: {
    label: '교수 · 관리자',
    shortLabel: '관리자',
    badgeClass: 'border-forest-200 bg-forest-50 text-forest-800',
  },
  member: {
    label: '승인 연구원',
    shortLabel: '연구원',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-800',
  },
  visitor: {
    label: '외부 방문자 (공개 열람)',
    shortLabel: '방문자',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
  },
}

export const VISIBILITY_META = {
  public: {
    label: '전체 공개',
    description: '외부 방문자도 열람 가능',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
  lab_only: {
    label: '연구실 미공개',
    description: '승인된 대학원생·교수만 열람',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  admin_only: {
    label: '교수 전용 (대외비)',
    description: '관리자 계정만 열람',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-800',
  },
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

export const db = getFirestore(app)
