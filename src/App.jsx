import { useEffect, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { AlertCircle, X } from 'lucide-react'
import { auth, db, googleProvider, isAdminUser } from './firebase'
import Navbar from './components/Navbar'
import ResearchTab from './components/ResearchTab'
import IdeasTab from './components/IdeasTab'
import { SoybeanIcon, CornIcon, WheatIcon } from './components/CropMotifs'
import { SAMPLE_RESEARCH_ITEMS, SAMPLE_IDEAS } from './data/sampleData'

export default function App() {
  const [activeTab, setActiveTab] = useState('research')
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const [researchItems, setResearchItems] = useState([])
  const [researchLoading, setResearchLoading] = useState(true)

  const [ideas, setIdeas] = useState([])
  const [ideasLoading, setIdeasLoading] = useState(true)

  const [notice, setNotice] = useState('')

  const isAdmin = isAdminUser(user)

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setAuthLoading(false)
    })
    return unsubscribe
  }, [])

  // Subscribe to Firestore: research_items
  useEffect(() => {
    const q = query(
      collection(db, 'research_items'),
      orderBy('createdAt', 'desc')
    )
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        setResearchItems(list)
        setResearchLoading(false)
      },
      (error) => {
        console.error('Firestore research_items error:', error)
        setResearchLoading(false)
        if (error.code === 'permission-denied') {
          setNotice(
            'Firestore 보안 규칙이 아직 설정되지 않아 데이터를 불러올 수 없습니다. Firebase 콘솔 → Firestore → 규칙(Rules) 탭에 안내된 보안 규칙을 게시해 주세요.'
          )
        }
      }
    )
    return unsubscribe
  }, [])

  // Subscribe to Firestore: ideas
  useEffect(() => {
    const q = query(collection(db, 'ideas'), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }))
        setIdeas(list)
        setIdeasLoading(false)
      },
      (error) => {
        console.error('Firestore ideas error:', error)
        setIdeasLoading(false)
        if (error.code === 'permission-denied') {
          setNotice(
            'Firestore 보안 규칙이 아직 설정되지 않아 데이터를 불러올 수 없습니다. Firebase 콘솔 → Firestore → 규칙(Rules) 탭에 안내된 보안 규칙을 게시해 주세요.'
          )
        }
      }
    )
    return unsubscribe
  }, [])

  const handleLogin = async () => {
    setNotice('')
    try {
      const result = await signInWithPopup(auth, googleProvider)
      if (!isAdminUser(result.user)) {
        setNotice(
          `${result.user.email} 계정은 방문자(읽기 전용) 계정입니다. 글 작성 및 수정은 지정된 관리자 구글 계정으로 로그인해 주세요.`
        )
      }
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') return
      if (error.code === 'auth/unauthorized-domain') {
        setNotice(
          '현재 도메인이 Firebase 승인된 도메인에 등록되지 않았습니다. Firebase 콘솔 → Authentication → 설정 → 승인된 도메인에 현재 주소를 추가해 주세요.'
        )
      } else {
        setNotice(`로그인 중 오류가 발생했습니다: ${error.message}`)
      }
    }
  }

  const handleLogout = async () => {
    setNotice('')
    await signOut(auth)
  }

  // Research CRUD
  const handleAddResearch = async (payload) => {
    await addDoc(collection(db, 'research_items'), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  const handleUpdateResearch = async (id, payload) => {
    await updateDoc(doc(db, 'research_items', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
  }

  const handleDeleteResearch = async (id) => {
    await deleteDoc(doc(db, 'research_items', id))
  }

  const handleSeedResearch = async () => {
    for (const item of SAMPLE_RESEARCH_ITEMS) {
      await addDoc(collection(db, 'research_items'), {
        title: item.title,
        category: item.category,
        year: item.year,
        lab: item.lab,
        summary: item.summary,
        tags: item.tags,
        links: item.links,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }
  }

  // Ideas CRUD
  const handleAddIdea = async (payload) => {
    await addDoc(collection(db, 'ideas'), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  const handleUpdateIdea = async (id, payload) => {
    await updateDoc(doc(db, 'ideas', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
  }

  const handleDeleteIdea = async (id) => {
    await deleteDoc(doc(db, 'ideas', id))
  }

  const handleSeedIdeas = async () => {
    for (const item of SAMPLE_IDEAS) {
      await addDoc(collection(db, 'ideas'), {
        category: item.category,
        title: item.title,
        content: item.content,
        date: item.createdAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f8faf8] text-stone-900">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        researchCount={researchItems.length}
        ideaCount={ideas.length}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />

      {notice && (
        <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice('')}
              className="rounded p-0.5 text-amber-700 hover:bg-amber-100"
              aria-label="알림 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'research' ? (
          <ResearchTab
            items={researchItems}
            loading={researchLoading}
            isAdmin={isAdmin}
            onAddItem={handleAddResearch}
            onUpdateItem={handleUpdateResearch}
            onDeleteItem={handleDeleteResearch}
            onSeedSamples={handleSeedResearch}
          />
        ) : (
          <IdeasTab
            ideas={ideas}
            loading={ideasLoading}
            isAdmin={isAdmin}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
            onSeedSamples={handleSeedIdeas}
          />
        )}
      </main>

      <footer className="border-t border-stone-200/80 bg-white/95">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-stone-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <SoybeanIcon className="h-4 w-4 text-forest-700" />
              <CornIcon className="h-4 w-4 text-wheat-600" />
              <WheatIcon className="h-4 w-4 text-wheat-600" />
            </div>
            <p className="font-medium text-stone-600">
              농학연구 아카이브 · 콩·옥수수·밀 작물학 연구실
            </p>
          </div>
          <p>Firebase Cloud Firestore 실시간 연동 버전</p>
        </div>
      </footer>
    </div>
  )
}
