import { NextResponse } from 'next/server'
import { generatePost, generateWeeklyPosts, generateCarouselStrategy } from '@/lib/groq'
import { researchAndVerify } from '@/lib/gemini'

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { type, niche, platform, topic, videoData } = body

        if (type === 'single') {
            const post = await generatePost(niche, platform, topic)
            return NextResponse.json({ post })
        }

        if (type === 'weekly') {
            const posts = await generateWeeklyPosts(niche, platform, topic)
            return NextResponse.json({ posts })
        }

        if (type === 'carousel') {
            let researchData = topic

            if (videoData) {
                const research = await researchAndVerify(topic, niche, videoData)
                researchData = research.enrichedContent
            }

            const strategy = await generateCarouselStrategy(
                niche,
                topic,
                researchData
            )

            return NextResponse.json({ strategy })
        }

        return NextResponse.json(
            { error: 'Invalid type' },
            { status: 400 }
        )
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to generate content' },
            { status: 500 }
        )
    }
}