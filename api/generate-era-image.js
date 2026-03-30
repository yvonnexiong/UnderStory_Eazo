const MINIMAX_API_KEY = process.env.MINIMAX
const MINIMAX_IMAGE_URL = 'https://api.minimaxi.chat/v1/image_generation'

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
    const { objectName, era } = JSON.parse(body)
    if (!era?.imagePrompt) throw new Error('No image prompt provided')

    const prompt = `${era.imagePrompt}. Children's storybook illustration, warm watercolor style, soft textures, no text.`

    const resp = await fetch(MINIMAX_IMAGE_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MINIMAX_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'image-01',
        prompt,
        n: 1,
        aspect_ratio: '1:1',
      }),
    })

    const data = await resp.json()
    const imageUrl = data?.data?.image_urls?.[0]

    if (!imageUrl) throw new Error('No image URL returned')

    // Download and convert to base64
    const imgResp = await fetch(imageUrl)
    const arrayBuffer = await imgResp.arrayBuffer()
    const imageBase64 = Buffer.from(arrayBuffer).toString('base64')

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ imageBase64 }))
  } catch (err) {
    console.error('generate-era-image error:', err?.message)
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: err.message || 'Server error' }))
  }
}
