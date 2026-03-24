import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const nicheId = searchParams.get('niche_id')
        let query = supabase
            .from('youtube_channels')
            .select('*')
            .order('created_at', { ascending: true })
        if (nicheId) query = query.eq('niche_id', nicheId)
        const { data, error } = await query
        if (error) throw error
        return NextResponse.json(data)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch channels' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()
        const { niche_id, channel_url } = body
        if (!niche_id || !channel_url) {
            return NextResponse.json({ error: 'niche_id and channel_url are required' }, { status: 400 })
        }
        const channelName = channel_url.split('@').pop()?.split('/')[0] || 'Unknown Channel'
        const { data, error } = await supabase
            .from('youtube_channels')
            .insert([{
                niche_id,
                channel_url,
                channel_name: channelName,
                status: 'active'
            }])
            .select()
            .single()
        if (error) throw error
        return NextResponse.json(data)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to add channel' }, { status: 500 })
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')
        if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })
        const { error } = await supabase.from('youtube_channels').delete().eq('id', id)
        if (error) throw error
        return NextResponse.json({ success: true })
    } catch (error) {
        return NextResponse.json({ error: 'Failed to delete channel' }, { status: 500 })
    }
}

export async function PATCH(request: Request) {
    try {
        const body = await request.json()
        const { id, status } = body
        if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })
        const { data, error } = await supabase
            .from('youtube_channels')
            .update({ status })
            .eq('id', id)
            .select()
            .single()
        if (error) throw error
        return NextResponse.json(data)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to update channel' }, { status: 500 })
    }
}