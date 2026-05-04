import os
import sys

# Get apiKey from .env
api_key = None
with open('.env', 'r') as f:
    for line in f:
        if line.startswith('ZHIPU_API_KEY='):
            api_key = line.strip().split('=')[1].strip('\'"')
        if line.startswith('OPENAI_API_KEY=') and not api_key:
            api_key = line.strip().split('=')[1].strip('\'"')

if not api_key:
    print("No Zhipu API Key found.")
    sys.exit()

from zhipuai import ZhipuAI
client = ZhipuAI(api_key=api_key) 

# Step 1: Upload video to get file_id for analysis
print("Uploading video...")
try:
    with open('public/uploads/douyin_video.mp4', 'rb') as f:
        upload_resp = client.files.create(
            file=f,
            purpose='video-understand'
        )
    print(upload_resp)
    video_url = getattr(upload_resp, 'url', getattr(upload_resp, 'file_url', upload_resp.id)) # the property name depends on Zhipu implementation
    print("File ID uploaded:", upload_resp.id)
    
    # Step 2: Use GLM-4V-Plus
    print("Inference GLM-4v-plus...")
    response = client.chat.completions.create(
        model="glm-4v-plus-0111", # glm-4v-plus or glm-4v-plus-0111
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "video_url",
                        "video_url": {
                            "url": upload_resp.id # usually pass fileid as url or in file_url
                        }
                    },
                    {
                        "type": "text",
                        "text": "这是一段抖音视频的内容，请帮我分析该视频到底讲了什么，核心观点是什么？请提炼出2-3个核心洞察。"
                    }
                ]
            }
        ],
        temperature=0.3
    )
    print("\n--- Output ---\n")
    print(response.choices[0].message.content)
except Exception as e:
    print("Error:", e)
