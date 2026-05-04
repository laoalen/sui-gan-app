const fs = require('fs');

async function testGLM() {
  const env = fs.readFileSync('.env', 'utf-8');
  let zhipuKey = null;
  for (const line of env.split('\n')) {
      if (line.startsWith('ZHIPU_API_KEY=')) {
          zhipuKey = line.split('=')[1].replace(/['"\r]/g, '');
      }
      if (line.startsWith('OPENAI_API_KEY=') && !zhipuKey) {
          zhipuKey = line.split('=')[1].replace(/['"\r]/g, '');
      }
  }

  // Zhipu's new Video API is usually model="glm-4v-plus", with "video_url" in content
  console.log("Key available:", zhipuKey ? zhipuKey.substring(0, 10) + '...' : 'no');

  const videoBuffer = fs.readFileSync('public/uploads/douyin_video.mp4');
  console.log("Video size mb:", videoBuffer.length / 1024 / 1024);
  const base64Video = videoBuffer.toString('base64');

  const payload = {
    model: "glm-4v-plus",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "video_url",
            video_url: {
              url: base64Video // Zhipu uses plain base64 without prefix!
            }
          },
          {
            type: "text",
            text: "视频里讲了什么？"
          }
        ]
      }
    ]
  };

  console.log("Fetching Zhipu API...");
  try {
      const resp = await fetch("https://open.bigmodel.cn/api/paas/v4/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${zhipuKey}`
        },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();
      console.log(JSON.stringify(data, null, 2));
  } catch(e) {
      console.error(e);
  }
}
testGLM();
