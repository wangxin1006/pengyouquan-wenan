// Netlify Serverless Function - AI 文案生成
exports.handler = async (event) => {
  // CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    }
  }

  let body
  try {
    body = JSON.parse(event.body)
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: '请求格式错误' }),
    }
  }

  const { prompt } = body
  if (!prompt) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: '缺少 prompt 参数' }),
    }
  }

  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: '未配置 DEEPSEEK_API_KEY' }),
    }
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
      return {
        statusCode: response.status,
        headers,
        body: JSON.stringify({
          error: errData.error?.message || 'AI 接口调用失败',
        }),
      }
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content || ''

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ content }),
    }
  } catch (err) {
    console.error('请求失败:', err)
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: '服务器内部错误' }),
    }
  }
}
