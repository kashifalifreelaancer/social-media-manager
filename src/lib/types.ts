export interface Niche {
    id: string
    name: string
    platforms: string[]
    topics: string[]
    color: number
    status: 'active' | 'paused'
    posting_time: string
    created_at: string
}

export interface YoutubeChannel {
    id: string
    niche_id: string
    channel_url: string
    channel_name: string
    status: 'active' | 'paused' | 'broken'
    last_checked: string
    last_video_id: string
    created_at: string
}

export interface Slide {
    title: string
    content: string
    needsImage: boolean
    imageUrl?: string
}

export interface Post {
    id: string
    niche_id: string
    platform: string
    source_video_url: string
    topic: string
    slides: Slide[]
    caption: string
    status: 'draft' | 'scheduled' | 'published'
    scheduled_at: string
    published_at: string
    buffer_post_id: string
    created_at: string
}

export interface Settings {
    id: string
    channel_name: string
    logo_url: string
    logo_position: 'both' | 'top-left' | 'bottom-right'
    groq_api_key: string
    google_api_key: string
    youtube_api_key: string
    buffer_token: string
}

export interface CarouselStrategy {
    hookHeadline: string
    slides: Slide[]
    cta: string
    imagePrompt: string
}

export const PLATFORMS = [
    'Instagram',
    'Facebook',
    'TikTok',
    'LinkedIn',
    'X'
]

export const NICHE_COLORS = [
    '#185FA5',
    '#0F6E56',
    '#854F0B',
    '#993C1D',
    '#534AB7',
    '#3B6D11'
]

export const DAYS = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
]