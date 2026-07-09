import { useState } from 'react'

const SCENARIOS = {
  product: {
    icon: '🛍️',
    label: '产品带货',
    desc: '微商文案 · 卖货转化',
    color: 'from-rose-500 to-orange-500',
    bg: 'bg-rose-50',
    categories: ['护肤', '母婴', '美食', '服装', '课程', '家居'],
    placeholder: '例如：新到一批韩系女装，面料超舒服，适合春天穿…',
    promptTemplate: (category, style, keywords) =>
      `你是一个专业的朋友圈营销文案写手。请为【${category}】品类生成5条朋友圈文案。

产品/卖点：${keywords}
风格：${style}

要求：
1. 每条文案2-5句话，适合朋友圈阅读习惯
2. 带emoji表情，生动有趣
3. 符合"${style}"风格特点
4. 每条文案之间用"---"分隔
5. 不要有序号和标签，直接输出纯文案
6. 文案要自然口语化，像真人写的，不要有AI味`,
  },
  personal: {
    icon: '📸',
    label: '个人日常',
    desc: '旅游·美食·心情',
    color: 'from-sky-500 to-teal-500',
    bg: 'bg-sky-50',
    categories: ['旅游', '美食', '心情', '节日祝福'],
    placeholder: '例如：周末去了海边，拍了好多照片想发朋友圈…',
    promptTemplate: (category, style, keywords) =>
      `你是一个擅长写朋友圈文案的生活博主。请为【${category}】场景生成5条朋友圈文案。

描述：${keywords}
风格：${style}

要求：
1. 每条文案2-5句话，自然口语化
2. 带emoji表情
3. 符合"${style}"风格特点
4. 每条文案之间用"---"分隔
5. 不要有序号和标签，直接输出纯文案
6. 不要有AI味，像真人朋友发的朋友圈`,
  },
  knowledge: {
    icon: '📚',
    label: '知识分享',
    desc: '读书·观点·干货',
    color: 'from-violet-500 to-purple-500',
    bg: 'bg-violet-50',
    categories: ['读书笔记', '观点输出', '干货分享'],
    placeholder: '例如：最近在读《纳瓦尔宝典》，想分享一些感悟…',
    promptTemplate: (category, style, keywords) =>
      `你是一个擅长知识类朋友圈的博主。请为【${category}】场景生成5条朋友圈文案。

主题/内容：${keywords}
风格：${style}

要求：
1. 每条文案3-6句话，有深度但不装
2. 带emoji表情
3. 符合"${style}"风格特点
4. 每条文案之间用"---"分隔
5. 不要有序号和标签，直接输出纯文案
6. 口语化表达，像真人分享，不要有AI味`,
  },
}

const STYLES = [
  { key: '亲切', icon: '😊', desc: '温暖近人' },
  { key: '幽默', icon: '😄', desc: '轻松好玩' },
  { key: '文艺', icon: '🌿', desc: '诗意优雅' },
  { key: '专业', icon: '💼', desc: '权威可信' },
  { key: '走心', icon: '💛', desc: '情感共鸣' },
]

export default function Generator({ onGenerated }) {
  const [scenario, setScenario] = useState('product')
  const [category, setCategory] = useState('护肤')
  const [style, setStyle] = useState('亲切')
  const [keywords, setKeywords] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const currentScenario = SCENARIOS[scenario]

  const handleGenerate = async () => {
    if (!keywords.trim()) {
      setError('请输入产品描述或关键词')
      return
    }
    setError('')
    setLoading(true)

    try {
      const prompt = currentScenario.promptTemplate(category, style, keywords.trim())

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })

      if (!response.ok) throw new Error('生成失败，请稍后重试')

      const data = await response.json()
      const texts = data.content
        .split('---')
        .map((t) => t.trim())
        .filter((t) => t.length > 0)

      if (texts.length === 0) throw new Error('生成结果为空，请重试')

      onGenerated(texts)
    } catch (err) {
      setError(err.message || '网络错误，请检查网络后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* ===== 场景选择卡片 ===== */}
      <div className="grid grid-cols-3 gap-3">
        {Object.entries(SCENARIOS).map(([key, val]) => (
          <button
            key={key}
            onClick={() => {
              setScenario(key)
              setCategory(val.categories[0])
            }}
            className={`relative p-3.5 rounded-2xl text-center transition-all duration-300
              ${scenario === key
                ? 'glass-card ring-2 ring-indigo-400/60 scale-[1.02]'
                : 'glass-card hover:scale-[1.01] active:scale-95'
              }`}
          >
            <div className="text-2xl mb-1.5">{val.icon}</div>
            <div
              className={`text-xs font-semibold ${scenario === key ? 'text-indigo-600' : 'text-gray-700'}`}
            >
              {val.label}
            </div>
            <div className="text-[10px] text-gray-400 mt-0.5 leading-tight">{val.desc}</div>
            {scenario === key && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center text-white text-[10px] shadow-md">
                ✓
              </div>
            )}
          </button>
        ))}
      </div>

      {/* ===== 品类选择 ===== */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">品类</span>
          <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent" />
        </div>
        <div className="flex flex-wrap gap-2">
          {currentScenario.categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                ${category === cat
                  ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 scale-[1.02]'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 active:scale-95'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* ===== 风格选择 ===== */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">风格</span>
          <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent" />
        </div>
        <div className="flex gap-2">
          {STYLES.map((s) => (
            <button
              key={s.key}
              onClick={() => setStyle(s.key)}
              className={`flex-1 py-3 rounded-xl text-center transition-all duration-200
                ${style === s.key
                  ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25 scale-[1.02]'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100 active:scale-95'
                }`}
            >
              <div className="text-lg">{s.icon}</div>
              <div className="text-xs font-medium mt-0.5">{s.key}</div>
              <div className="text-[10px] opacity-70 mt-0.5 hidden sm:block">{s.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* ===== 内容输入 ===== */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">描述</span>
          <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent" />
        </div>
        <textarea
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
          placeholder={currentScenario.placeholder}
          rows={3}
          className="w-full px-4 py-3.5 bg-gray-50 rounded-xl text-sm resize-none
                     border border-gray-100 placeholder:text-gray-400 text-gray-700
                     focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-transparent
                     focus:bg-white transition-all duration-200"
        />
      </div>

      {/* ===== 错误提示 ===== */}
      {error && (
        <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-sm animate-fade-in-up">
          <span className="text-base">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* ===== 生成按钮 ===== */}
      <button
        onClick={handleGenerate}
        disabled={loading}
        className={`relative w-full py-4 rounded-2xl text-white font-bold text-lg
                     transition-all duration-300 overflow-hidden
          ${loading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:shadow-xl hover:shadow-purple-500/30 active:scale-[0.98] animate-pulse-glow'
          }`}
      >
        {loading ? (
          <span className="flex items-center justify-center gap-3">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            AI 正在创作中...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-2">
            <span className="text-xl">✨</span>
            一键生成文案
          </span>
        )}
      </button>
    </div>
  )
}
