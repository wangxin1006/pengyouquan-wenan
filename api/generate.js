// Vercel Serverless Function - AI 文案生成接口
export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { prompt } = req.body

  if (!prompt) {
    return res.status(400).json({ error: '缺少 prompt 参数' })
  }

  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: '未配置 DEEPSEEK_API_KEY 环境变量' })
  }

  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content:
              '你是一个专业的朋友圈文案写手。请严格按照用户要求生成文案，用"---"分隔每条文案。',
          },
          { role: 'user', content: prompt },
        ],
        max_tokens: 2000,
        temperature: 0.9,
      }),
    })

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}))
      console.error('DeepSeek API 错误:', errData)
      return res.status(response.status).json({
        error: errData.error?.message || 'AI 接口调用失败',
      })
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content || ''

    res.json({ content })
  } catch (err) {
    console.error('请求失败:', err)
    res.status(500).json({ error: '服务器内部错误，请稍后重试' })
  }
}
