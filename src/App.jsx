import { useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { AlertCircle, X } from 'lucide-react'
import {
  auth,
  db,
  googleProvider,
  isPrimaryAdmin,
  resolveUserRole,
} from './firebase'
import { APP_MODULES, canAccessModule } from './config/features'
import Navbar from './components/Navbar'
import TopicsTab from './components/TopicsTab'
import TasksTab from './components/TasksTab'
import ResearchTab from './components/ResearchTab'
import MeetingsAiTab from './components/MeetingsAiTab'
import ImageStudioTab from './components/ImageStudioTab'
import IdeasTab from './components/IdeasTab'
import LabAdminTab from './components/LabAdminTab'
import { SoybeanIcon, CornIcon, WheatIcon } from './components/CropMotifs'
import {
  SAMPLE_MEMBERS,
  SAMPLE_TOPICS,
  SAMPLE_TASKS,
  SAMPLE_MEETINGS,
  SAMPLE_RESEARCH_ITEMS,
  SAMPLE_IDEAS,
} from './data/sampleData'

function sortByCreatedAtDesc(list) {
  return [...list].sort((a, b) => {
    const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0
    const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0
    return tB - tA
  })
}

export default function App() {
  const [activeTab, setActiveTab] = useState('topics')
  const [user, setUser] = useState(null)
  const [memberRecord, setMemberRecord] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [roleLoading, setRoleLoading] = useState(false)

  // Lab data states
  const [members, setMembers] = useState([])
  const [topics, setTopics] = useState([])
  const [topicsLoading, setTopicsLoading] = useState(true)
  const [tasks, setTasks] = useState([])
  const [tasksLoading, setTasksLoading] = useState(false)
  const [meetings, setMeetings] = useState([])
  const [meetingsLoading, setMeetingsLoading] = useState(false)
  const [researchItems, setResearchItems] = useState([])
  const [researchLoading, setResearchLoading] = useState(true)
  const [ideas, setIdeas] = useState([])
  const [ideasLoading, setIdeasLoading] = useState(true)

  const [notice, setNotice] = useState('')

  const userRole = resolveUserRole(user, memberRecord)
  const isAdmin = userRole === 'admin'
  const isMember = userRole === 'member' || isAdmin

  // 1. Observe Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      if (!currentUser) {
        setMemberRecord(null)
        setRoleLoading(false)
      } else if (isPrimaryAdmin(currentUser)) {
        setMemberRecord({
          email: currentUser.email.toLowerCase(),
          role: 'admin',
          active: true,
        })
        setRoleLoading(false)
      } else {
        setRoleLoading(true)
      }
      setAuthLoading(false)
    })
    return unsubscribe
  }, [])

  // 2. Check signed-in user's own lab_members/{email} doc for RBAC
  useEffect(() => {
    if (!user || !user.email || isPrimaryAdmin(user)) return
    const emailKey = user.email.toLowerCase()
    const unsubscribe = onSnapshot(
      doc(db, 'lab_members', emailKey),
      (snap) => {
        setMemberRecord(snap.exists() ? { id: snap.id, ...snap.data() } : null)
        setRoleLoading(false)
      },
      (err) => {
        console.error('Member role lookup error:', err)
        setMemberRecord(null)
        setRoleLoading(false)
      }
    )
    return unsubscribe
  }, [user])

  // Redirect away from private tab if user loses permission
  useEffect(() => {
    const currentMod = APP_MODULES.find((m) => m.id === activeTab)
    if (currentMod && !canAccessModule(userRole, currentMod.minRole)) {
      setActiveTab('topics')
    }
  }, [userRole, activeTab])

  const handlePermissionError = (error) => {
    if (error?.code === 'permission-denied') {
      setNotice(
        '새 3단계 권한 Firestore 보안 규칙(firestore.rules)을 Firebase 콘솔 → Firestore → 규칙(Rules) 탭에 게시해야 모든 기능이 정상 작동합니다.'
      )
    }
  }

  // 3. Subscribe to lab_members (only for member/admin)
  useEffect(() => {
    if (authLoading || roleLoading || !isMember) {
      setMembers([])
      return
    }
    const unsubscribe = onSnapshot(
      collection(db, 'lab_members'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        list.sort((a, b) => (a.role === 'admin' ? -1 : b.role === 'admin' ? 1 : (a.name || '').localeCompare(b.name || '')))
        setMembers(list)
      },
      (err) => {
        console.error('lab_members error:', err)
        handlePermissionError(err)
      }
    )
    return unsubscribe
  }, [authLoading, roleLoading, isMember])

  // 4. Subscribe to research_topics (role-scoped query, client-sorted -> zero index needed)
  useEffect(() => {
    if (authLoading || roleLoading) return
    setTopicsLoading(true)

    const colRef = collection(db, 'research_topics')
    const q = isAdmin
      ? colRef
      : isMember
      ? query(colRef, where('visibility', 'in', ['public', 'lab_only']))
      : query(colRef, where('visibility', '==', 'public'))

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        setTopics(sortByCreatedAtDesc(list))
        setTopicsLoading(false)
      },
      (err) => {
        console.error('research_topics error:', err)
        setTopicsLoading(false)
        handlePermissionError(err)
      }
    )
    return unsubscribe
  }, [authLoading, roleLoading, isAdmin, isMember])

  // 5. Subscribe to tasks (member/admin only)
  useEffect(() => {
    if (authLoading || roleLoading || !isMember) {
      setTasks([])
      setTasksLoading(false)
      return
    }
    setTasksLoading(true)

    const colRef = collection(db, 'tasks')
    const q = isAdmin ? colRef : query(colRef, where('visibility', '==', 'lab_only'))

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        setTasks(sortByCreatedAtDesc(list))
        setTasksLoading(false)
      },
      (err) => {
        console.error('tasks error:', err)
        setTasksLoading(false)
        handlePermissionError(err)
      }
    )
    return unsubscribe
  }, [authLoading, roleLoading, isAdmin, isMember])

  // 6. Subscribe to meetings (member/admin only)
  useEffect(() => {
    if (authLoading || roleLoading || !isMember) {
      setMeetings([])
      setMeetingsLoading(false)
      return
    }
    setMeetingsLoading(true)

    const colRef = collection(db, 'meetings')
    const q = isAdmin ? colRef : query(colRef, where('visibility', '==', 'lab_only'))

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        setMeetings(sortByCreatedAtDesc(list))
        setMeetingsLoading(false)
      },
      (err) => {
        console.error('meetings error:', err)
        setMeetingsLoading(false)
        handlePermissionError(err)
      }
    )
    return unsubscribe
  }, [authLoading, roleLoading, isAdmin, isMember])

  // 7. Subscribe to research_items (role-scoped)
  useEffect(() => {
    if (authLoading || roleLoading) return
    setResearchLoading(true)

    const colRef = collection(db, 'research_items')
    const q = isAdmin
      ? colRef
      : isMember
      ? query(colRef, where('visibility', 'in', ['public', 'lab_only']))
      : query(colRef, where('visibility', '==', 'public'))

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        setResearchItems(sortByCreatedAtDesc(list))
        setResearchLoading(false)
      },
      (err) => {
        console.error('research_items error:', err)
        setResearchLoading(false)
        handlePermissionError(err)
      }
    )
    return unsubscribe
  }, [authLoading, roleLoading, isAdmin, isMember])

  // 8. Subscribe to ideas (role-scoped)
  useEffect(() => {
    if (authLoading || roleLoading) return
    setIdeasLoading(true)

    const colRef = collection(db, 'ideas')
    const q = isAdmin
      ? colRef
      : isMember
      ? query(colRef, where('visibility', 'in', ['public', 'lab_only']))
      : query(colRef, where('visibility', '==', 'public'))

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        setIdeas(sortByCreatedAtDesc(list))
        setIdeasLoading(false)
      },
      (err) => {
        console.error('ideas error:', err)
        setIdeasLoading(false)
        handlePermissionError(err)
      }
    )
    return unsubscribe
  }, [authLoading, roleLoading, isAdmin, isMember])

  // Count legacy docs lacking visibility field (so admin can one-click migrate)
  const legacyCount = useMemo(() => {
    if (!isAdmin) return 0
    const rLegacy = researchItems.filter((i) => !i.visibility || !i.crop).length
    const iLegacy = ideas.filter((i) => !i.visibility).length
    return rLegacy + iLegacy
  }, [isAdmin, researchItems, ideas])

  // Auth Handlers
  const handleLogin = async () => {
    setNotice('')
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (error) {
      if (error.code === 'auth/popup-closed-by-user') return
      if (error.code === 'auth/unauthorized-domain') {
        setNotice(
          '현재 도메인이 Firebase 승인된 도메인에 등록되지 않았습니다. Firebase 콘솔 → Authentication → 설정 → 승인된 도메인에 추가해 주세요.'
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

  // Members CRUD
  const handleSaveMember = async (payload) => {
    const emailKey = payload.email.toLowerCase()
    const existing = members.find((m) => m.email?.toLowerCase() === emailKey)
    if (existing) {
      await updateDoc(doc(db, 'lab_members', emailKey), {
        name: payload.name,
        role: payload.role,
        position: payload.position,
        cropFocus: payload.cropFocus,
        active: payload.active,
        updatedAt: serverTimestamp(),
      })
    } else {
      await setDoc(doc(db, 'lab_members', emailKey), {
        email: emailKey,
        name: payload.name,
        role: payload.role,
        position: payload.position,
        cropFocus: payload.cropFocus,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }
  }

  const handleToggleMemberActive = async (member) => {
    await updateDoc(doc(db, 'lab_members', member.email.toLowerCase()), {
      active: member.active === false ? true : false,
      updatedAt: serverTimestamp(),
    })
  }

  const handleDeleteMember = async (email) => {
    await deleteDoc(doc(db, 'lab_members', email.toLowerCase()))
  }

  // Topics CRUD
  const handleAddTopic = async (payload) => {
    await addDoc(collection(db, 'research_topics'), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  const handleUpdateTopic = async (id, payload) => {
    await updateDoc(doc(db, 'research_topics', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
  }

  const handleDeleteTopic = async (id) => {
    await deleteDoc(doc(db, 'research_topics', id))
  }

  const handleSeedTopics = async () => {
    for (const t of SAMPLE_TOPICS) {
      await handleAddTopic(t)
    }
  }

  // Tasks CRUD
  const handleAddTask = async (payload) => {
    await addDoc(collection(db, 'tasks'), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  const handleUpdateTask = async (id, payload) => {
    await updateDoc(doc(db, 'tasks', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
  }

  const handleDeleteTask = async (id) => {
    await deleteDoc(doc(db, 'tasks', id))
  }

  const handleSeedTasks = async () => {
    for (const tk of SAMPLE_TASKS) {
      await handleAddTask(tk)
    }
  }

  // Meetings CRUD
  const handleAddMeeting = async (payload) => {
    await addDoc(collection(db, 'meetings'), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  const handleUpdateMeeting = async (id, payload) => {
    await updateDoc(doc(db, 'meetings', id), {
      ...payload,
      updatedAt: serverTimestamp(),
    })
  }

  const handleDeleteMeeting = async (id) => {
    await deleteDoc(doc(db, 'meetings', id))
  }

  const handleSeedMeetings = async () => {
    for (const m of SAMPLE_MEETINGS) {
      await handleAddMeeting(m)
    }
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
      await handleAddResearch({
        title: item.title,
        category: item.category,
        crop: item.crop,
        topicTitle: item.topicTitle,
        year: item.year,
        lab: item.lab,
        summary: item.summary,
        tags: item.tags,
        links: item.links,
        visibility: item.visibility,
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
      await handleAddIdea({
        category: item.category,
        title: item.title,
        content: item.content,
        date: item.createdAt,
        visibility: item.visibility,
      })
    }
  }

  // One-click unified lab seed
  const handleSeedAllSamples = async () => {
    if (members.length === 0) {
      for (const m of SAMPLE_MEMBERS) {
        await handleSaveMember(m)
      }
    }
    if (topics.length === 0) await handleSeedTopics()
    if (tasks.length === 0) await handleSeedTasks()
    if (meetings.length === 0) await handleSeedMeetings()
    if (researchItems.length === 0) await handleSeedResearch()
    if (ideas.length === 0) await handleSeedIdeas()
  }

  // Migrate v1 documents lacking visibility/crop/topicTitle
  const handleMigrateLegacyDocs = async () => {
    let count = 0
    for (const item of researchItems) {
      if (!item.visibility || !item.crop || item.topicTitle === undefined) {
        const text = `${item.title || ''} ${(item.tags || []).join(' ')}`
        const detectedCrop = text.includes('콩')
          ? '콩'
          : text.includes('옥수수')
          ? '옥수수'
          : text.includes('밀')
          ? '밀'
          : '복합/공통'
        await updateDoc(doc(db, 'research_items', item.id), {
          title: item.title || '',
          category: item.category || '작물연구',
          crop: item.crop || detectedCrop,
          topicTitle: item.topicTitle || '',
          year: item.year || '2026',
          lab: item.lab || '',
          summary: item.summary || '',
          tags: item.tags || [],
          links: item.links || [],
          visibility: item.visibility || 'public',
          updatedAt: serverTimestamp(),
        })
        count += 1
      }
    }
    for (const idea of ideas) {
      if (!idea.visibility) {
        await updateDoc(doc(db, 'ideas', idea.id), {
          category: idea.category || '랩미팅',
          title: idea.title || '',
          content: idea.content || '',
          date: idea.date || '2026-12-18',
          visibility: 'public',
          updatedAt: serverTimestamp(),
        })
        count += 1
      }
    }
    return count
  }

  const counts = {
    topics: topics.length,
    tasks: tasks.filter((t) => t.status !== '완료').length,
    research: researchItems.length,
    meetings: meetings.length,
    ideas: ideas.length,
    members: members.length,
  }

  return (
    <div className="flex min-h-screen flex-col text-stone-900">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={counts}
        user={user}
        userRole={userRole}
        authLoading={authLoading || roleLoading}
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8">
        {activeTab === 'topics' && (
          <TopicsTab
            topics={topics}
            tasks={tasks}
            members={members}
            loading={topicsLoading}
            userRole={userRole}
            onAddTopic={handleAddTopic}
            onUpdateTopic={handleUpdateTopic}
            onDeleteTopic={handleDeleteTopic}
            onSeedSamples={handleSeedTopics}
          />
        )}

        {activeTab === 'tasks' && isMember && (
          <TasksTab
            tasks={tasks}
            topics={topics}
            members={members}
            loading={tasksLoading}
            userRole={userRole}
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            onSeedSamples={handleSeedTasks}
          />
        )}

        {activeTab === 'research' && (
          <ResearchTab
            items={researchItems}
            topics={topics}
            loading={researchLoading}
            userRole={userRole}
            onAddItem={handleAddResearch}
            onUpdateItem={handleUpdateResearch}
            onDeleteItem={handleDeleteResearch}
            onSeedSamples={handleSeedResearch}
          />
        )}

        {activeTab === 'meetings' && isMember && (
          <MeetingsAiTab
            meetings={meetings}
            topics={topics}
            tasks={tasks}
            researchItems={researchItems}
            members={members}
            loading={meetingsLoading}
            userRole={userRole}
            onAddMeeting={handleAddMeeting}
            onUpdateMeeting={handleUpdateMeeting}
            onDeleteMeeting={handleDeleteMeeting}
            onCreateTaskFromAi={handleAddTask}
            onSeedSamples={handleSeedMeetings}
          />
        )}

        {activeTab === 'studio' && isMember && <ImageStudioTab />}

        {activeTab === 'ideas' && (
          <IdeasTab
            ideas={ideas}
            loading={ideasLoading}
            userRole={userRole}
            onAddIdea={handleAddIdea}
            onUpdateIdea={handleUpdateIdea}
            onDeleteIdea={handleDeleteIdea}
            onSeedSamples={handleSeedIdeas}
          />
        )}

        {activeTab === 'admin' && isAdmin && (
          <LabAdminTab
            members={members}
            legacyCount={legacyCount}
            onSaveMember={handleSaveMember}
            onToggleMemberActive={handleToggleMemberActive}
            onDeleteMember={handleDeleteMember}
            onSeedAllSamples={handleSeedAllSamples}
            onMigrateLegacyDocs={handleMigrateLegacyDocs}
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
              농학연구 아카이브 · 콩·옥수수·밀 작물학 연구실 통합 플랫폼
            </p>
          </div>
          <p>Firebase 3단계 권한 제어 · Gemini 보안 서버리스 연동</p>
        </div>
      </footer>
    </div>
  )
}
