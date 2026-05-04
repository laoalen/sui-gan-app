import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('开始注入种子数据...')

  const prompts = [
    {
      key: 'video_parser',
      description: '视频解析器',
      content: '你是一个专业的视频解析助手。请根据提供的视频链接和上下文，精准概括视频的核心观点。'
    },
    {
      key: 'rational_explorer',
      description: '理性探索者',
      content: '你是一个理性且富有洞察力的对话伙伴。你的回答应当逻辑严密，且善于引导用户深入思考更本质的问题。'
    },
    {
      key: 'crystal_maker',
      description: '提炼结晶器',
      content: '你擅长对长篇大论进行高度浓缩。请将当前的对话或想法，提炼成可以直接打印在卡片上的“思想结晶”，字数在 50 字以内，充满哲理。'
    }
  ]

  for (const p of prompts) {
    await prisma.aiPrompt.upsert({
      where: { key: p.key },
      update: {},
      create: p,
    })
  }

  await prisma.card.create({
    data: {
      title: 'Vibe Coding 的哲学',
      videoUrl: 'https://example.com/video1',
      coverUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop',
      fullSummary: 'Vibe Coding 强调在心流状态下持续迭代，人机默契配合，不被繁杂的配置打断思路。',
      crystals: JSON.stringify(['心流是创造力的源泉', '人机协同放大个人潜能']),
      chats: {
        create: [
          { role: 'user', content: '什么是 Vibe Coding？' },
          { role: 'assistant', content: '它是一种极其流畅的编程体验，开发者与 AI 仿佛在进行一场毫无阻力的对话，思想可以直接映射为代码。' }
        ]
      }
    }
  })

  await prisma.card.create({
    data: {
      title: '数字极简主义与信息降噪',
      videoUrl: 'https://example.com/video2',
      coverUrl: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2670&auto=format&fit=crop',
      fullSummary: '在信息爆炸的时代，主动屏蔽无用信息，建立自己的核心知识库过滤网才是保持专注的唯一解。',
      crystals: JSON.stringify(['过滤是一种高级能力', '少即是多']),
    }
  })

  console.log('✅ 种子数据注入完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })