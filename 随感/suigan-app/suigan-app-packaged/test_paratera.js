const { createOpenAI } = require('@ai-sdk/openai');
const { generateText } = require('ai');
const fs = require('fs');

async function testParateraVideo() {
    const key = "sk-lIhkLKsIs4PWyA7VtzsSFQ";
    const baseURL = "https://llmapi.paratera.com/v1";
    
    console.log("Loading video...");
    const videoBuffer = fs.readFileSync('public/uploads/douyin_video.mp4');
    const base64 = videoBuffer.toString('base64');
    console.log("Base64 size:", (base64.length / 1024 / 1024).toFixed(2), "MB");
    
    // Some platforms require specific format or URL
    const payload = {
        model: "GLM-4V-Plus-0111", // or whatever the user requested
        messages: [
            {
                role: "user",
                content: [
                    { type: "text", text: "帮忙总结这个视频，提炼2-3个核心洞察" },
                    { type: "video_url", video_url: { url: `data:video/mp4;base64,${base64}` } }
                ]
            }
        ]
    };
    
    console.log("Sending to Paratera GLM-4V-Plus...");
    try {
        const resp = await fetch("https://llmapi.paratera.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${key}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });
        
        console.log("Status:", resp.status);
        const data = await resp.json();
        if (data.choices && data.choices[0]) {
             console.log("Output:", data.choices[0].message.content);
        } else {
             console.log("Error response:", JSON.stringify(data, null, 2));
        }
    } catch(e) {
        console.log(e);
    }
}
testParateraVideo();