import Groq from 'groq-sdk'

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY!
})

export async function generatePost(
    niche: string,
    platform: string,
    topic: string
): Promise<string> {
    const platformRules: Record<string, string> = {
        Instagram: 'Visual-first caption, 3-5 hashtags, max 300 words, engaging',
        Facebook: 'Conversational, encourages engagement, slightly longer form',
        TikTok: 'Punchy hook, energetic, short, ends with follow CTA',
        LinkedIn: 'Professional, thought-leadership tone, insightful',
        X: 'Concise, punchy, max 280 characters, 1-2 hashtags max',
    }

    const rules = platformRules[platform] || platformRules.Instagram

    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: 'user',
                content: `Write a single professional ${platform} post for a ${niche} content creator about: "${topic}".
Tone: Professional yet approachable and educational.
Platform rules: ${rules}
Return ONLY the post text. No explanation, no preamble.`,
            },
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.8,
        max_tokens: 1000,
    })

    return completion.choices[0]?.message?.content || ''
}

export async function generateWeeklyPosts(
    niche: string,
    platform: string,
    topic: string
): Promise<Record<string, string>> {
    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: 'user',
                content: `Generate 7 unique professional ${platform} posts for a full week, all themed around "${topic}" for a ${niche} content creator.
Tone: Professional, educational, approachable.
Return ONLY valid JSON like this (no markdown, no explanation):
{"Monday":"post here","Tuesday":"post here","Wednesday":"post here","Thursday":"post here","Friday":"post here","Saturday":"post here","Sunday":"post here"}`,
            },
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.8,
        max_tokens: 3000,
    })

    const raw = completion.choices[0]?.message?.content || '{}'
    const clean = raw.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
}

export async function generateCarouselStrategy(
    niche: string,
    topic: string,
    researchData: string
): Promise<{
    hookHeadline: string
    slides: Array<{ title: string; content: string; needsImage: boolean }>
    cta: string
    imagePrompt: string
}> {
    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: 'user',
                content: `You are a social media expert. Create a carousel post strategy for a ${niche} content creator.

Research data: ${researchData}
Topic: ${topic}

Return ONLY valid JSON (no markdown):
{
  "hookHeadline": "BOLD HOOK TEXT (max 5 words, all caps)",
  "slides": [
    {"title": "slide title", "content": "slide content with example", "needsImage": true/false}
  ],
  "cta": "friendly English CTA text for last slide",
  "imagePrompt": "detailed prompt for hook image showing confident South Asian male 25-30"
}

Include 4-6 slides. needsImage true only for abstract concepts.`,
            },
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.7,
        max_tokens: 2000,
    })

    const raw = completion.choices[0]?.message?.content || '{}'
    const clean = raw.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
}