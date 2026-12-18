import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import ResearchTab from './components/ResearchTab'
import IdeasTab from './components/IdeasTab'
import { SAMPLE_RESEARCH_ITEMS, SAMPLE_IDEAS } from './data/sampleData'

const STORAGE_KEY = 'agronomy_archive_ideas_v1'

export default function App() {
  const [activeTab, setActiveTab] = useState('research')
  const [ideas, setIdeas] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          return parsed
        }
      }
    } catch {
      // Fall back to default sample data if localStorage is unavailable
    }
    return SAMPLE_IDEAS
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas))
    } catch {
      // Ignore storage write errors in restricted browser contexts
    }
  }, [ideas])

  const handleAddIdea = (newIdea) => {
    setIdeas((prev) => [newIdea, ...prev])
  }

  const handleDeleteIdea = (id) => {
    setIdeas((prev) => prev.filter((item) => item.id !== id))
  }

  const handleResetSamples = () => {
    setIdeas(SAMPLE_IDEAS)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f8faf8] text-stone-900">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        researchCount={SAMPLE_RESEARCH_ITEMS.length}
        ideaCount={ideas.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'research' ? (
          <ResearchTab items={SAMPLE_RESEARCH_ITEMS} />
        ) : (
          <IdeasTab
            ideas={ideas}
            onAddIdea={handleAddIdea}
            onDeleteIdea={handleDeleteIdea}
            onResetSamples={handleResetSamples}
          />
        )}
      </main>

      <footer className="border-t border-stone-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-stone-500 sm:flex-row sm:px-6 lg:px-8">
          <p className="font-medium text-stone-600">
            농학연구 아카이브 · Agronomy Research Archive
          </p>
          <p>1차 프로토타입 버전 (브라우저 샘플 데이터 기반)</p>
        </div>
      </footer>
    </div>
  )
}
