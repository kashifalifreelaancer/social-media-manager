import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!)

export async function researchAndVerify(
    topic: string,
    niche: string,
    videoData: {
        title: string
        description: string
    }
): Promise<{
    verified: boolean
    enrichedContent: string
    keyPoints: string[]
    suggestedAngles: string[]
}> {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

    const prompt = `You are a research expert for a ${niche} content creator.

Video Title: ${videoData.title}
Video Description: ${videoData.description}
Topic: ${topic}

Please:
1. Verify if the information is accurate
2. Enrich with additional context
3. Extract 4-6 key points for a carousel post
4. Suggest 2-3 content angles

Return ONLY valid JSON (no markdown):
{
  "verified": true/false,
  "enrichedContent": "enriched description here",
  "keyPoints": ["point 1", "point 2", "point 3", "point 4"],
  "suggestedAngles": ["angle 1", "angle 2"]
}`

    const result = await model.generateContent(prompt)
    const raw = result.response.text()
    const clean = raw.replace(/\`\`\`json|\`\`\`/g, '').trim()
    return JSON.parse(clean)
}

export async function generateImagePrompt(
    hookHeadline: string,
    niche: string
): Promise<string> {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' })

    const backgrounds = [
        'deep navy blue with light rays',
        'dark purple with cinematic glow',
        'deep red with dramatic spotlight',
        'forest green with soft glow',
        'charcoal black with neon accent',
    ]

    const poses = [
        'pointing directly at viewer',
        'thumbs up with confident smile',
        'arms crossed looking powerful',
        'leaning forward intensely',
        'shocked surprised expression',
    ]

    const bg = backgrounds[Math.floor(Math.random() * backgrounds.length)]
    const pose = poses[Math.floor(Math.random() * poses.length)]

    const prompt = `Create a detailed image generation prompt for a viral Instagram carousel cover.

Hook headline: "${hookHeadline}"
Niche: ${niche}
Background: ${bg}
Pose: ${pose}

Write a detailed prompt for Imagen 3 that will generate a high-quality, 
viral social media hook image. The image must feature a confident South Asian 
male aged 25-30, modern clothing, ${pose}, ${bg} background, 
bold text overlay saying "${hookHeadline}", 1:1 square format, 
high contrast, sharp, eye-catching.

Return ONLY the image prompt text, nothing else.`

    const result = await model.generateContent(prompt)
    return result.response.text()
}