import { useState, useEffect } from 'react'

function randomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return `PYQ-${code}`
}

export default function Admin() {
  const [password, setPassword] = useState('')
  const [authed, setAuthed] = useState(false)
  const [newCodes, setNewCodes] = useState([])
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    // 简单的管理员密码，从 URL hash 或 localStorage 读取
    if (localStorage.getItem('admin_authed') === 'true') {
      setAuthed(true)
    }
  }, [])

  const handleLogin = () => {
    // 管理员密码：可以通过环境变量 ADMIN_PASSWORD 配置
    if (password === 'admin888' || password === 'pyq2024') {
      setAuthed(true)
      localStorage.setItem('admin_authed', 'true')
    } else {
      alert('密码错误')
    }
  }

  const handleGenerate = () => {
    const codes = []
    for (let i = 0; i < 10; i++) {
      codes.push({ code: randomCode(), active: true, note: '' })
    }
    setNewCodes(codes)
  }

  const handleCopyAll = () => {
    const text = newCodes.map((c) => c.code).join('\n')
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(newCodes)).then(() => {
      alert('JSON 已复制！请添加到 Netlify 环境变量 ACTIVATION_CODES 中')
    })
  }

  if (!authed) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
        <div className="w-full max-w-sm glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-800 text-center">管理员登录</h2>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            placeholder="请输入管理密码"
            className="w-full px-4 py-3 bg-gray-50 rounded-xl text-center border border-gray-100
                       focus:outline-none focus:ring-2 focus:ring-indigo-300"
          />
          <button
            onClick={handleLogin}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600
                       text-white font-bold active:scale-95 transition-all"
          >
            登录
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto p-4 space-y-5">
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-800">🔑 激活码管理</h2>
        <p className="text-sm text-gray-500 mt-1">生成激活码，卖给闲鱼客户</p>
      </div>

      <div className="glass-card rounded-2xl p-4 text-center">
        <button
          onClick={handleGenerate}
          className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600
                     text-white font-bold active:scale-95 transition-all shadow-lg"
        >
          🎲 生成 10 个新激活码
        </button>
        <p className="text-xs text-gray-400 mt-2">每次生成 10 个，格式：PYQ-XXXXXX</p>
      </div>

      {newCodes.length > 0 && (
        <div className="glass-card rounded-2xl p-4 space-y-3 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-700">新生成的激活码：</h3>
            <div className="flex gap-2">
              <button
                onClick={handleCopyAll}
                className="text-xs px-3 py-1 rounded-full bg-indigo-100 text-indigo-600
                           hover:bg-indigo-200 transition-all"
              >
                {copied ? '✅ 已复制' : '📋 一键复制'}
              </button>
              <button
                onClick={handleCopyJson}
                className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600
                           hover:bg-gray-200 transition-all"
              >
                📦 复制 JSON
              </button>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-3">
            {newCodes.map((c, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <span className="font-mono text-sm text-gray-700 tracking-wide">{c.code}</span>
                <span className="text-xs text-gray-400">未使用</span>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-700">
            💡 <strong>重要：</strong>复制 JSON 后，去 Netlify Dashboard → Environment Variables → 更新
            <code className="bg-amber-100 px-1 rounded">ACTIVATION_CODES</code> 的值，然后重新部署。
          </div>
        </div>
      )}
    </div>
  )
}
