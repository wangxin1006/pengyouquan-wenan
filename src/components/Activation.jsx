import { useState } from 'react'

export default function Activation({ onActivated }) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleActivate = async () => {
    if (!code.trim()) {
      setError('请输入激活码')
      return
    }
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/.netlify/functions/validate-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim().toUpperCase() }),
      })

      const data = await res.json()

      if (data.valid) {
        // 激活成功，保存到本地
        localStorage.setItem('activation_code', code.trim().toUpperCase())
        localStorage.setItem('activated_at', Date.now().toString())
        onActivated(code.trim().toUpperCase())
      } else {
        setError(data.error || '激活码无效，请检查后重试')
      }
    } catch {
      setError('网络错误，请检查网络后重试')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleActivate()
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      {/* Logo */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600
                        flex items-center justify-center text-4xl mx-auto mb-4
                        shadow-xl shadow-indigo-500/25 animate-float">
          📱
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          朋友圈文案生成器
        </h1>
        <p className="text-sm text-gray-500">
          输入激活码，解锁全部功能
        </p>
      </div>

      {/* 激活码输入 */}
      <div className="w-full max-w-sm">
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            onKeyDown={handleKeyDown}
            placeholder="请输入激活码"
            maxLength={12}
            className="w-full px-4 py-3.5 bg-gray-50 rounded-xl text-center text-lg font-mono
                       tracking-widest border border-gray-100
                       focus:outline-none focus:ring-2 focus:ring-indigo-300
                       focus:border-transparent focus:bg-white transition-all
                       placeholder:text-gray-400 placeholder:tracking-normal placeholder:font-sans placeholder:text-sm"
          />

          {error && (
            <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-100
                            rounded-xl text-red-600 text-sm animate-fade-in-up">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={handleActivate}
            disabled={loading}
            className={`w-full py-3.5 rounded-xl text-white font-bold text-base
                       transition-all duration-300
              ${loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:shadow-lg hover:shadow-purple-500/25 active:scale-[0.98]'
              }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                验证中...
              </span>
            ) : (
              '🔓 激活使用'
            )}
          </button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          还没有激活码？
          <a href="https://xianyu.taobao.com" target="_blank" rel="noopener noreferrer"
             className="text-indigo-500 hover:underline ml-1">
            去闲鱼购买 →
          </a>
        </p>
      </div>
    </div>
  )
}
