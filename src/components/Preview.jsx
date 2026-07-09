import { useRef, useState, useCallback } from 'react'
import html2canvas from 'html2canvas'

function getTimeStr() {
  const now = new Date()
  const h = now.getHours().toString().padStart(2, '0')
  const m = now.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

const AVATAR_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
]

function hashCode(str) {
  let hash = 0
  for (let i = 0; i < (str || '').length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

export default function Preview({ texts, selectedText, onSelectText }) {
  const previewRef = useRef(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showTip, setShowTip] = useState(true)

  const handleSaveImage = useCallback(async () => {
    if (!previewRef.current) return
    setSaving(true)
    try {
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        backgroundColor: '#EDEDED',
        useCORS: true,
      })
      const link = document.createElement('a')
      link.download = `朋友圈文案_${Date.now()}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      console.error('保存图片失败:', err)
    } finally {
      setSaving(false)
    }
  }, [])

  const avatarColor = AVATAR_COLORS[hashCode(selectedText) % AVATAR_COLORS.length]

  return (
    <div className="space-y-5">
      {/* ===== 文案选择 ===== */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            选择文案
          </span>
          <span className="text-xs text-gray-400">· 共 {texts.length} 条</span>
          <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent" />
        </div>
        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          {texts.map((text, i) => (
            <button
              key={i}
              onClick={() => onSelectText(text)}
              className={`w-full text-left p-3 rounded-xl text-sm transition-all duration-200
                ${text === selectedText
                  ? 'bg-indigo-50 border-2 border-indigo-300 shadow-sm'
                  : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                }`}
            >
              <div className="flex items-start gap-2">
                <span
                  className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5
                    ${text === selectedText ? 'bg-indigo-500 text-white' : 'bg-gray-300 text-white'}`}
                >
                  {i + 1}
                </span>
                <span className={`leading-relaxed line-clamp-3 ${text === selectedText ? 'text-indigo-900' : 'text-gray-600'}`}>
                  {text}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ===== 朋友圈预览 ===== */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            预览效果
          </span>
          <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent" />
          {showTip && (
            <button
              onClick={() => setShowTip(false)}
              className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full"
            >
              长按可保存 ✕
            </button>
          )}
        </div>

        {/* 手机框 */}
        <div className="bg-gray-200 rounded-[2rem] p-2.5 shadow-inner mx-auto" style={{ maxWidth: 390 }}>
          {/* 状态栏 */}
          <div className="bg-[#EDEDED] rounded-t-[1.5rem] pt-2 pb-1 px-6">
            <div className="flex justify-between items-center">
              <div className="text-[10px] font-semibold text-gray-500">{getTimeStr()}</div>
              <div className="flex gap-1 items-center">
                <div className="w-3 h-3 rounded-full border border-gray-400" />
                <div className="text-[10px] text-gray-500">5G</div>
                <div className="w-4 h-2 rounded-sm border border-gray-400 relative">
                  <div className="absolute inset-0.5 bg-gray-500 rounded-sm" style={{ width: '70%' }} />
                </div>
              </div>
            </div>
          </div>

          {/* 朋友圈内容 */}
          <div
            ref={previewRef}
            className="bg-[#EDEDED] pb-4"
          >
            {/* 朋友圈卡片 */}
            <div className="bg-white mx-2 rounded-lg overflow-hidden shadow-sm">
              {/* 用户信息 */}
              <div className="flex items-center gap-2.5 px-3 pt-3 pb-2">
                <div
                  className="w-11 h-11 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm"
                  style={{ backgroundColor: avatarColor }}
                >
                  我
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[#576b95] leading-tight">
                    用户昵称
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    刚刚
                  </div>
                </div>
                <div className="text-gray-400 tracking-widest text-xs">···</div>
              </div>

              {/* 文案 */}
              <div className="px-3 pb-3">
                <p className="text-[15px] leading-relaxed text-[#1a1a1a] whitespace-pre-wrap">
                  {selectedText}
                </p>
              </div>

              {/* 底部操作栏 */}
              <div className="flex items-center justify-between px-3 py-2.5 border-t border-gray-50/80 bg-gray-50/50">
                <div className="flex items-center gap-5">
                  <span className="text-sm">❤️</span>
                  <span className="text-sm">💬</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                  <span className="text-sm">👍</span>
                  赞
                </div>
              </div>
            </div>

            {/* 朋友圈之间的间距 */}
            <div className="h-3" />
          </div>

          {/* 底部横条 */}
          <div className="bg-[#EDEDED] rounded-b-[1.5rem] pt-1 pb-2 flex justify-center">
            <div className="w-28 h-1 bg-gray-300 rounded-full" />
          </div>
        </div>
      </div>

      {/* ===== 保存按钮 ===== */}
      <button
        onClick={handleSaveImage}
        disabled={saving}
        className={`relative w-full py-4 rounded-2xl text-white font-bold text-lg
                     transition-all duration-300 overflow-hidden
          ${saving
            ? 'bg-gray-400 cursor-not-allowed'
            : saved
              ? 'bg-gradient-to-r from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/25'
              : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:shadow-xl hover:shadow-purple-500/30 active:scale-[0.98] animate-pulse-glow'
          }`}
      >
        {saving ? (
          <span className="flex items-center justify-center gap-3">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            正在生成高清图片...
          </span>
        ) : saved ? (
          <span className="flex items-center justify-center gap-2">
            <span className="text-xl">✅</span>
            已保存到相册！
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <span className="text-xl">📸</span>
            保存为朋友圈截图
          </span>
        )}
      </button>
    </div>
  )
}
