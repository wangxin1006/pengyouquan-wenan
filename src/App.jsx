import { useState, useEffect } from 'react'
import Activation from './components/Activation'
import Generator from './components/Generator'
import Preview from './components/Preview'
import Admin from './components/Admin'

export default function App() {
  const isAdmin = window.location.hash === '#admin'
  const [activated, setActivated] = useState(false)
  const [checking, setChecking] = useState(true)
  const [currentView, setCurrentView] = useState('generator')
  const [generatedTexts, setGeneratedTexts] = useState([])
  const [selectedText, setSelectedText] = useState('')

  // 检查本地是否已有激活码
  useEffect(() => {
    const savedCode = localStorage.getItem('activation_code')
    if (savedCode) {
      // 验证保存的激活码是否仍然有效
      fetch('/.netlify/functions/validate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: savedCode }),
      })
        .then((res) => res.json())
        .then((data) => {
          setActivated(data.valid)
          setChecking(false)
        })
        .catch(() => {
          setActivated(true) // 网络错误时允许离线使用
          setChecking(false)
        })
    } else {
      setChecking(false)
    }
  }, [])

  const handleActivated = (code) => {
    setActivated(true)
  }

  const handleGenerated = (texts) => {
    setGeneratedTexts(texts)
    setSelectedText(texts[0] || '')
    setCurrentView('preview')
  }

  const handleBack = () => {
    setCurrentView('generator')
  }

  if (isAdmin) {
    return <Admin />
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin text-3xl">⏳</div>
      </div>
    )
  }

  if (!activated) {
    return <Activation onActivated={handleActivated} />
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-20 w-80 h-80 bg-gradient-to-br from-indigo-400/15 to-purple-400/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-gradient-to-tr from-amber-400/10 to-pink-400/10 rounded-full blur-3xl" />
      </div>

      {/* 顶部导航 */}
      <header className="sticky top-0 z-20 glass-card border-b border-white/50">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm shadow-lg shadow-indigo-500/25">
              📱
            </div>
            <h1 className="text-base font-bold text-gray-800 tracking-tight">
              朋友圈文案生成器
            </h1>
          </div>
          {currentView === 'preview' && (
            <button
              onClick={handleBack}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium
                         bg-gray-100 text-gray-600 hover:bg-gray-200
                         transition-all active:scale-95"
            >
              <span className="text-xs">←</span> 返回编辑
            </button>
          )}
        </div>
      </header>

      {/* 主内容区 */}
      <main className="relative max-w-lg mx-auto px-4 py-5">
        <div className="animate-fade-in-up" key={currentView}>
          {currentView === 'generator' ? (
            <Generator onGenerated={handleGenerated} />
          ) : (
            <Preview
              texts={generatedTexts}
              selectedText={selectedText}
              onSelectText={setSelectedText}
            />
          )}
        </div>
      </main>
    </div>
  )
}
