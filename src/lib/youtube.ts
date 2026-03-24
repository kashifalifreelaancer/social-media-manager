import axios from 'axios'

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY!
const BASE_URL = 'https://www.googleapis.com/youtube/v3'

export async function getChannelId(channelUrl: string): Promise<string> {
    const username = channelUrl.split('/').pop() || ''

    const response = await axios.get(`${BASE_URL}/search`, {
        params: {
            part: 'snippet',
            q: username,
            type: 'channel',
            key: YOUTUBE_API_KEY,
        },
    })

    return response.data.items[0]?.id?.channelId || ''
}

export async function getLatestVideos(channelId: string, lastVideoId?: string) {
    const response = await axios.get(`${BASE_URL}/search`, {
        params: {
            part: 'snippet',
            channelId,
            order: 'date',
            type: 'video',
            maxResults: 5,
            key: YOUTUBE_API_KEY,
        },
    })

    const videos = response.data.items || []

    if (lastVideoId) {
        const newVideos = []
        for (const video of videos) {
            if (video.id.videoId === lastVideoId) break
            newVideos.push(video)
        }
        return newVideos
    }

    return videos
}

export async function getVideoDetails(videoId: string) {
    const response = await axios.get(`${BASE_URL}/videos`, {
        params: {
            part: 'snippet,contentDetails',
            id: videoId,
            key: YOUTUBE_API_KEY,
        },
    })

    const video = response.data.items[0]
    if (!video) return null

    return {
        id: videoId,
        title: video.snippet.title,
        description: video.snippet.description,
        channelTitle: video.snippet.channelTitle,
        publishedAt: video.snippet.publishedAt,
        url: `https://www.youtube.com/watch?v=${videoId}`,
    }
}

export async function validateChannel(channelUrl: string): Promise<{
    valid: boolean
    channelName?: string
    channelId?: string
}> {
    try {
        const channelId = await getChannelId(channelUrl)
        if (!channelId) return { valid: false }

        const response = await axios.get(`${BASE_URL}/channels`, {
            params: {
                part: 'snippet',
                id: channelId,
                key: YOUTUBE_API_KEY,
            },
        })

        const channel = response.data.items[0]
        if (!channel) return { valid: false }

        return {
            valid: true,
            channelName: channel.snippet.title,
            channelId,
        }
    } catch {
        return { valid: false }
    }
}