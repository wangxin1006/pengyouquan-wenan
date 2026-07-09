// 激活码验证接口
exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' }
  }

  let body
  try {
    body = JSON.parse(event.body)
  } catch {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ valid: false, error: '请求格式错误' }),
    }
  }

  const { code } = body
  if (!code) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ valid: false, error: '请输入激活码' }),
    }
  }

  // 从环境变量读取激活码列表
  const codesJson = process.env.ACTIVATION_CODES || '[]'
  let codes
  try {
    codes = JSON.parse(codesJson)
  } catch {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ valid: false, error: '系统配置错误' }),
    }
  }

  // 查找匹配的激活码
  const found = codes.find(
    (c) => c.code.toUpperCase() === code.toUpperCase() && c.active
  )

  if (!found) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ valid: false, error: '激活码无效或已过期' }),
    }
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ valid: true }),
  }
}
