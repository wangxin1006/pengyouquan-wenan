import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const PORT = process.env.SERVER_PORT || 3001

app.use(cors())
app.use(express.json())

// AI 文案生成接口
app.post('/api/generate', async (req, res) => {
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
})

app.listen(PORT, () => {
  console.log(`✅ API 服务已启动: http://localhost:${PORT}`)
})
