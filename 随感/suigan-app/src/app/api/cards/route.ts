import * as fs from 'fs';
import * as path from 'path';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createOpenAI } from '@ai-sdk/openai';
import { generateText } from 'ai';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy_key',
  baseURL: process.env.OPENAI_BASE_URL || 'https://llmapi.paratera.com/v1',
});

// eslint-disable-next-line
// eslint-disable-next-line
const zhipu = createOpenAI({
  apiKey: process.env.ZHIPU_API_KEY,
  baseURL: 'https://open.bigmodel.cn/api/paas/v4/',
});

export async function GET() {
  try {
    const cards = await prisma.card.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { chats: true }
        }
      }
    });
    return NextResponse.json(cards);
  } catch (error) {
    console.error('Fetch cards error:', error);
    return NextResponse.json({ error: '获取卡片列表失败' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let { title, videoUrl, coverUrl, fullSummary, crystals } = body;
    const { tags } = body;
    let generatedTags = tags;
    const sourceText = body.sourceText;

    // AI 生成逻辑
    if (sourceText && !title && !fullSummary) {
      console.log('AI Parsing source:', sourceText);
      let contextText = sourceText;

      // 检查是否有抖音短链接
      const douyinMatch = sourceText.match(/https?:\/\/v\.douyin\.com\/[\w]+/);
      if (douyinMatch) {
         const douyinUrl = douyinMatch[0];
         console.log('检测到抖音链接，使用 Python 爬虫提取:', douyinUrl);
         try {
             // 优先从环境变量读取脚本路径，否则回退到相对路径（本地开发默认）
             const scriptPath = process.env.PYTHON_SPIDER_PATH || path.join(process.cwd(), '../scripts/douyin_phaser.py');
             const { stdout } = await execAsync(`python "${scriptPath}" "${douyinUrl}"`);
             if (stdout.includes('JSON output:')) {
                 const parts = stdout.split('JSON output:');
                 // 取最后一次出现 JSON output: 之后的内容，防止 dry-run 里面也有 JSON output 干扰
                 const jsonPart = parts[parts.length - 1].trim();
                 // Protect against subsequent debug prints after JSON output
                 const cleanJson = jsonPart.substring(0, jsonPart.lastIndexOf('}') + 1);
                 const douyinData = JSON.parse(cleanJson);
                 if (douyinData.data) {
                     const data = douyinData.data;
                     const titleFromDouyin = data.title || '';
                     const author = data.author || '';
                     const parsedCoverUrl = data.cover || '';
                     const items = data.items || [];
                     let parsedVideoUrl = '';
                     let localVideoPath = '';
                     if (items.length > 0 && items[0].type === 'video') {
                         parsedVideoUrl = items[0].video_url;
                         localVideoPath = items[0].local_path;
                     }
                     
                     // 如果有视频下载到本地，我们调用 GLM-4V-Plus 提取文本
                     let glmVideoInsight = '';
                     if (localVideoPath && fs.existsSync(localVideoPath)) {
                         try {
                             console.log("准备调用 GLM-4V-Plus-0111 取视频内容...");
                             const videoBuffer = fs.readFileSync(localVideoPath);
                             const base64Video = videoBuffer.toString('base64');
                             
                             const payload = {
                                 model: "GLM-4V-Plus-0111",
                                 messages: [
                                     {
                                         role: "user",
                                         content: [
                                             { type: "text", text: "请你详细且客观地提取这个视频的全部关键文字内容、核心观点以及画面中呈现的任何重要信息（如知识点、操作步骤、图表文字等）。尽可能完整地保留原视频作者的论述逻辑链和细节，不要做过多的主观删减或极简概括，因为你的输出将作为后续深度理解引擎的唯一信息源。请将视频的每一个核心信息点都详细列出。" },
                                             { type: "video_url", video_url: { url: `data:video/mp4;base64,${base64Video}` } }
                                         ]
                                     }
                                 ]
                             };
                             const apiKey = process.env.OPENAI_API_KEY;
                             const baseURL = process.env.OPENAI_BASE_URL || 'https://llmapi.paratera.com/v1';
                             
                             const glmResp = await fetch(`${baseURL}/chat/completions`, {
                                 method: "POST",
                                 headers: {
                                     "Authorization": `Bearer ${apiKey}`,
                                     "Content-Type": "application/json"
                                 },
                                 body: JSON.stringify(payload)
                             });
                             const glmData = await glmResp.json();
                             if (glmData.choices && glmData.choices[0]) {
                                 glmVideoInsight = glmData.choices[0].message.content;
                                 console.log("GLM 视频理解成功：", glmVideoInsight.slice(0, 50));
                             } else {
                                 console.log("GLM 解析异常:", glmData.error || glmData);
                             }
                         } catch (e) {
                             console.error("GLM 视频读取/推断失败:", e);
                         }
                     }
                     
                     // 把爬到的信息以及大模型的理解交给 DeepSeek 二次处理或者作为上下文
                     contextText = `这是抖音分享内容。作者: ${author}\n标题/文案: ${titleFromDouyin}`;
                     if (glmVideoInsight) {
                         contextText += `\n\n[多模态大模型对原视频的理解]:\n${glmVideoInsight}`;
                     }
                     if (parsedCoverUrl && !coverUrl) coverUrl = parsedCoverUrl;
                     if (parsedVideoUrl && !videoUrl) videoUrl = parsedVideoUrl;
                 }
             }
         } catch (e) {
             console.error('调用抖音爬虫脚本失败:', e);
         }
      }

      const systemContent = `你是一个极具洞察力和共情能力的学习笔记架构师。用户会提交一段多模态分析或者文本链接（可能来自视频或文字）。
你的任务是深入作者原本的“表述逻辑”与“心流”，不要像机器一样干瘪地概括，而是要像一位学霸朋友在做主观的、充满活人感的深度笔记。

必须以严格的 JSON 格式返回，结构必须包含四个字段：
{
  "title": "内容的主观提炼标题（一语的或者是高度概括的核心主题，要有一定吸引力）",
  "fullSummary": "使用非常主观且有活人温度的语气，分为两部分来写：第一段用两三句话生动概括这个分享的核心意义（不要使用任何符号包裹栏目名）；第二段另起一行，用『1. xxx：xxxxx』这样结构清晰的分点格式，将作者要传达的关键知识点、底层逻辑、或实操步骤事无巨细地拆解出来（像真实的学霸笔记复盘，必须保留重要数据或干货）。总字数在200-400字之间。",
  "crystals": ["提炼核心洞察1：带有启发的短句（不仅是复述，带点思考）", "提炼核心观点2", "提炼核心动作/认知3"],
  "tags": ["标签1", "标签2", "标签3"]
}

请确保返回且仅返回合法的 JSON 对象，不要含有其他任何多余的解释或 markdown 标记块，直接输出 JSON 字符串。
注：必须仔细理解上下文中给出的“大模型对原视频的理解”等源素材，不要忽略里面的任何知识细节！`;
      try {
        const { text } = await generateText({
          model: openai('DeepSeek-V3.2'),
          prompt: systemContent + '\n\n用户输入内容：' + contextText,
        });

        console.log('AI Response:', text);

        let cleanJson = text.trim();
        // 尝试用正则提取 ```json ... ``` 或者 ``` ... ``` 中的内容
        const jsonMatch = cleanJson.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch && jsonMatch[1]) {
            cleanJson = jsonMatch[1].trim();
        } else {
            // 如果大模型没有返回代码块，而是混杂了文本，尝试找第一个 { 和最后一个 }
            const startIdx = cleanJson.indexOf('{');
            const endIdx = cleanJson.lastIndexOf('}');
            if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
                cleanJson = cleanJson.substring(startIdx, endIdx + 1);
            }
        }
        const parsed = JSON.parse(cleanJson);
        title = parsed.title;
        fullSummary = parsed.fullSummary;
        crystals = parsed.crystals;
        generatedTags = parsed.tags;
        
        // 如果是 URL，提取到 videoUrl
        if(sourceText.startsWith('http')) {
            videoUrl = sourceText;
            coverUrl = 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564'; // default art
        }
      } catch(parseErr) {
        console.error('解析AI生成的JSON失败或调用大模型出错:', parseErr);
        title = '提取失败';
        fullSummary = '由于接口调用失败或格式异常，无法解析出准确摘要。\n输入内容：' + sourceText;
      }
    }

    const newCard = await prisma.card.create({
      data: {
        title: title || '新灵感卡片',
        videoUrl,
        coverUrl,
        fullSummary,
        crystals: crystals ? JSON.stringify(crystals) : null,
        tags: generatedTags ? JSON.stringify(generatedTags) : null,
      },
    });

    return NextResponse.json(newCard, { status: 201 });
  } catch (error) {
    console.error('Create card error:', error);
    return NextResponse.json({ error: '创建卡片失败' }, { status: 500 });
  }
}

