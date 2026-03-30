const MINIMAX_API_KEY = process.env.MINIMAX
const MINIMAX_CHAT_URL = 'https://api.minimaxi.chat/v1/chat/completions'
const MINIMAX_TTS_URL = 'https://api.minimaxi.chat/v1/t2a_v2'
const CHAT_MODEL = 'MiniMax-Text-01'
const VOICE_ID = 'Wise_Woman'

async function chat(messages, maxTokens = 1024) {
  const resp = await fetch(MINIMAX_CHAT_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${MINIMAX_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model: CHAT_MODEL, messages, max_tokens: maxTokens }),
  })
  const data = await resp.json()
  if (!resp.ok || data.error) throw new Error(data?.error?.message || `Chat API error ${resp.status}`)
  const raw = data.choices?.[0]?.message?.content || ''
  return raw.replace(/<think>[\s\S]*?<\/think>/g, '').trim()
}

const STORY_PROMPT = `You are Understory, an AI that helps kids understand the hidden human effort behind everyday objects.

The user provides an image.

Your job:
1. Identify the main object in the image. Choose one simple, everyday object. Ignore background clutter.
2. Write a short audio story for kids about how people made or got this object long ago.

Story requirements:
- Audience: kids age 4–8
- Tone: warm, simple, slightly magical
- Length: 60–90 words
- Short sentences, easy vocabulary
- Focus on: how people made/found/got it, the effort it took, one vivid scene, one fun fact
- End with: "Next time you see this, remember..."

If the image is unclear, output:
OBJECT: unknown
STORY:
I couldn't quite see it. Can you try a different angle?

Output format (always use these exact labels on their own lines):
OBJECT: <1-3 word name, lowercase>
STORY:
<story text here>`

const TTS_PROMPT = (story) => `Rewrite this story as a gentle voiceover for a young child (age 4–8).

Rules:
- Warm, calm, like a parent at bedtime
- Natural pauses via commas and short sentences
- Max 80 words spoken aloud (under 45 seconds)
- No stage directions, no labels, no title

Story:
${story}

Output only the rewritten story text. Nothing else.`

const ERAS_PROMPT = (objectName) => `Generate a historical timeline for the object: "${objectName}".

Return exactly 4 eras showing how this object evolved through history.

Output valid JSON array only. No markdown, no explanation. Format:
[
  {
    "label": "Era Name",
    "shortLabel": "Short (1-2 words)",
    "years": "Year range",
    "description": "1-2 sentences for kids about this era (age 4-8, simple words)",
    "imagePrompt": "Detailed illustration prompt for this era in warm watercolor storybook style"
  }
]`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405)
    res.end('Method not allowed')
    return
  }

  let body = ''
  await new Promise((resolve, reject) => {
    req.on('data', chunk => { body += chunk })
    req.on('end', resolve)
    req.on('error', reject)
  })

  try {
    const { imageBase64, mimeType = 'image/jpeg' } = JSON.parse(body)
    if (!imageBase64) throw new Error('No image provided')

    // Step 1: Vision + story
    const visionResp = await chat([
      {
        role: 'system',
        content: STORY_PROMPT,
      },
      {
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } },
          { type: 'text', text: 'What is this object? Tell me its story.' },
        ],
      },
    ], 512)

    // Parse object name and story
    const objectMatch = visionResp.match(/OBJECT:\s*(.+)/i)
    const storyMatch = visionResp.match(/STORY:\s*([\s\S]+)/i)
    const objectName = objectMatch?.[1]?.trim() || 'this object'
    const storyText = storyMatch?.[1]?.trim() || visionResp

    // Step 2: TTS rewrite + eras in parallel
    const [ttsText, erasRaw] = await Promise.all([
      chat([
        { role: 'system', content: 'You are a children\'s audio story editor.' },
        { role: 'user', content: TTS_PROMPT(storyText) },
      ], 256),
      chat([
        { role: 'system', content: 'You are a children\'s history educator. Output only valid JSON.' },
        { role: 'user', content: ERAS_PROMPT(objectName) },
      ], 1024),
    ])

    // Parse eras
    let eras = []
    try {
      const jsonMatch = erasRaw.match(/\[[\s\S]*\]/)
      eras = JSON.parse(jsonMatch?.[0] || erasRaw)
    } catch {
      eras = []
    }

    // Step 3: TTS
    const ttsResp = await fetch(MINIMAX_TTS_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MINIMAX_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: ttsText,
        model: 'speech-02-hd',
        voice_setting: { voice_id: VOICE_ID, speed: 0.88, vol: 1.0, pitch: -2 },
        audio_setting: { sample_rate: 32000, bitrate: 128000, format: 'mp3' },
      }),
    })

    const ttsData = await ttsResp.json()
    const audioHex = ttsData?.data?.audio
    if (!audioHex) throw new Error('No audio returned from TTS')

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      objectName,
      storyText,
      audioBase64: Buffer.from(audioHex, 'hex').toString('base64'),
      eras,
    }))
  } catch (err) {
    console.error('generate-story error:', err?.message)
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: err.message || 'Server error' }))
  }
}
