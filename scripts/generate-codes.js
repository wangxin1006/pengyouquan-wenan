/**
 * 激活码生成脚本
 * 用法: node scripts/generate-codes.js [数量] [前缀]
 * 示例: node scripts/generate-codes.js 20 PYQ
 *
 * 输出格式可以直接复制到 Netlify 环境变量 ACTIVATION_CODES 中
 */

const count = parseInt(process.argv[2]) || 20
const prefix = (process.argv[3] || 'PYQ').toUpperCase()

function randomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // 去掉易混淆字符 0/O/1/I
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return `${prefix}-${code}`
}

const codes = []
for (let i = 0; i < count; i++) {
  codes.push({
    code: randomCode(),
    active: true,
    note: '',
  })
}

// 输出 JSON（可直接用于环境变量）
console.log('\n===== 复制以下内容到 Netlify ACTIVATION_CODES 环境变量 =====\n')
console.log(JSON.stringify(codes))
console.log('\n===== 激活码列表（发给客户）=====\n')
codes.forEach((c, i) => {
  console.log(`${String(i + 1).padStart(2, '0')}. ${c.code}`)
})
console.log(`\n共生成 ${count} 个激活码`)
