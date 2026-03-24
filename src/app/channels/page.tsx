'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'
import { Niche, YoutubeChannel } from '@/lib/types'
import toast from 'react-hot-toast'

export default function ChannelsPage() {
    const [niches, setNiches] = useState<Niche[]>([])
    const [channels, setChannels] = useState<YoutubeChannel[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [selectedNiche, setSelectedNiche] = useState('')
    const [channelUrl, setChannelUrl] = useState('')
    const [bulkUrls, setBulkUrls] = useState('')
    const [mode, setMode] = useState<'single' | 'bulk'>('single')

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [nichesRes, channelsRes] = await Promise.all([
                fetch('/api/niches'),
                fetch('/api/channels'),
            ])
            const nichesData = await nichesRes.json()
            const channelsData = await channelsRes.json()
            setNiches(Array.isArray(nichesData) ? nichesData : [])
            setChannels(Array.isArray(channelsData) ? channelsData : [])
            if (nichesData.length > 0) setSelectedNiche(nichesData[0].id)
        } catch {
            toast.error('Failed to load data')
        } finally {
            setLoading(false)
        }
    }

    const addChannel = async () => {
        if (!selectedNiche) return toast.error('Select a niche first')
        if (!channelUrl.trim()) return toast.error('Enter a channel URL')
        setSaving(true)
        try {
            const res = await fetch('/api/channels', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    niche_id: selectedNiche,
                    channel_url: channelUrl.trim(),
                }),
            })
            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.error)
            }
            toast.success('Channel added!')
            setChannelUrl('')
            fetchData()
        } catch (error: any) {
            toast.error(error.message || 'Failed to add channel')
        } finally {
            setSaving(false)
        }
    }

    const addBulkChannels = async () => {
        if (!selectedNiche) return toast.error('Select a niche first')
        const urls = bulkUrls.split('\n').map(u => u.trim()).filter(Boolean)
        if (!urls.length) return toast.error('Enter at least one URL')
        setSaving(true)
        let success = 0
        for (const url of urls) {
            try {
                const res = await fetch('/api/channels', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ niche_id: selectedNiche, channel_url: url }),
                })
                if (res.ok) success++
            } catch { }
        }
        toast.success(`${success}/${urls.length} channels added!`)
        setBulkUrls('')
        fetchData()
        setSaving(false)
    }

    const deleteChannel = async (id: string) => {
        try {
            await fetch(`/api/channels?id=${id}`, { method: 'DELETE' })
            toast.success('Channel removed')
            fetchData()
        } catch {
            toast.error('Failed to remove channel')
        }
    }

    const toggleChannelStatus = async (channel: YoutubeChannel) => {
        try {
            await fetch('/api/channels', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: channel.id,
                    status: channel.status === 'active' ? 'paused' : 'active',
                }),
            })
            toast.success('Status updated')
            fetchData()
        } catch {
            toast.error('Failed to update')
        }
    }

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 p-6">
                <div className="mb-6">
                    <h1 className="text-xl font-medium text-gray-900">YouTube Channels</h1>
                    <p className="text-sm text-gray-500 mt-1">Add channels to monitor for new content</p>
                </div>
                <div className="bg-white border border-gray-100 rounded-xl p-5 mb-5">
                    <div className="text-sm font-medium text-gray-900 mb-4">Add channels</div>
                    <div className="mb-4">
                        <label className="text-xs text-gray-500 block mb-1.5">Select niche</label>
                        <select
                            value={selectedNiche}
                            onChange={e => setSelectedNiche(e.target.value)}
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
                        >
                            {niches.map(n => (
                                <option key={n.id} value={n.id}>{n.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2 mb-4">
                        {(['single', 'bulk'] as const).map(m => (
                            <button
                                key={m}
                                onClick={() => setMode(m)}
                                className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${mode === m
                                    ? 'bg-gray-900 text-white border-gray-900'
                                    : 'bg-white text-gray-500 border-gray-200'
                                    }`}
                            >
                                {m === 'single' ? 'Single channel' : 'Bulk add'}
                            </button>
                        ))}
                    </div>
                    {mode === 'single' ? (
                        <div className="flex gap-2">
                            <input
                                value={channelUrl}
                                onChange={e => setChannelUrl(e.target.value)}
                                placeholder="https://www.youtube.com/@channelname"
                                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
                            />
                            <button
                                onClick={addChannel}
                                disabled={saving}
                                className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm hover:bg-gray-700 transition-colors disabled:opacity-50"
                            >
                                {saving ? 'Adding...' : 'Add'}
                            </button>
                        </div>
                    ) : (
                        <div>
                            <textarea
                                value={bulkUrls}
                                onChange={e => setBulkUrls(e.target.value)}
                                placeholder={'https://www.youtube.com/@channel1\nhttps://www.youtube.com/@channel2'}
                                rows={5}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400 mb-2"
                            />
                            <button
                                onClick={addBulkChannels}
                                disabled={saving}
                                className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm hover:bg-gray-700 transition-colors disabled:opacity-50"
                            >
                                {saving ? 'Adding...' : 'Add all channels'}
                            </button>
                        </div>
                    )}
                </div>
                <div className="text-sm font-medium text-gray-900 mb-3">
                    Your channels ({channels.length})
                </div>
                {loading ? (
                    <div className="text-sm text-gray-400">Loading...</div>
                ) : channels.length === 0 ? (
                    <div className="bg-white border border-gray-100 rounded-xl p-8 text-center text-sm text-gray-400">
                        No channels yet — add your first one above!
                    </div>
                ) : (
                    niches.map(niche => {
                        const nicheChannels = channels.filter(c => c.niche_id === niche.id)
                        if (!nicheChannels.length) return null
                        return (
                            <div key={niche.id} className="mb-4">
                                <div className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">
                                    {niche.name}
                                </div>
                                {nicheChannels.map(channel => (
                                    <div key={channel.id} className="bg-white border border-gray-100 rounded-xl p-4 mb-2 flex items-center justify-between">
                                        <div>
                                            <div className="text-sm font-medium text-gray-900">
                                                {channel.channel_name || 'Unknown Channel'}
                                            </div>
                                            <div className="text-xs text-gray-400 mt-0.5">{channel.channel_url}</div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => toggleChannelStatus(channel)}
                                                className={`text-xs px-3 py-1 rounded-lg border transition-colors ${channel.status === 'active'
                                                    ? 'border-green-200 text-green-600 hover:bg-green-50'
                                                    : 'border-amber-200 text-amber-600 hover:bg-amber-50'
                                                    }`}
                                            >
                                                {channel.status === 'active' ? 'Active' : 'Paused'}
                                            </button>
                                            <button
                                                onClick={() => deleteChannel(channel.id)}
                                                className="text-xs px-3 py-1 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )
                    })
                )}
            </main>
        </div>
    )
}