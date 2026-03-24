'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'
import { Niche, PLATFORMS } from '@/lib/types'
import toast from 'react-hot-toast'

export default function NichesPage() {
    const [niches, setNiches] = useState<Niche[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [form, setForm] = useState({
        name: '',
        platforms: [] as string[],
        topics: '',
        posting_time: '09:00',
    })

    useEffect(() => {
        fetchNiches()
    }, [])

    const fetchNiches = async () => {
        try {
            const res = await fetch('/api/niches')
            const data = await res.json()
            setNiches(Array.isArray(data) ? data : [])
        } catch {
            toast.error('Failed to load niches')
        } finally {
            setLoading(false)
        }
    }

    const togglePlatform = (platform: string) => {
        setForm(prev => ({
            ...prev,
            platforms: prev.platforms.includes(platform)
                ? prev.platforms.filter(p => p !== platform)
                : [...prev.platforms, platform],
        }))
    }

    const addNiche = async () => {
        if (!form.name.trim()) return toast.error('Please enter a niche name')
        if (!form.platforms.length) return toast.error('Select at least one platform')
        setSaving(true)
        try {
            const res = await fetch('/api/niches', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: form.name,
                    platforms: form.platforms,
                    topics: form.topics.split(',').map(t => t.trim()).filter(Boolean),
                    color: niches.length % 6,
                    posting_time: form.posting_time,
                }),
            })
            if (!res.ok) throw new Error()
            toast.success('Niche added!')
            setForm({ name: '', platforms: [], topics: '', posting_time: '09:00' })
            fetchNiches()
        } catch {
            toast.error('Failed to add niche')
        } finally {
            setSaving(false)
        }
    }

    const deleteNiche = async (id: string) => {
        try {
            await fetch(`/api/niches?id=${id}`, { method: 'DELETE' })
            toast.success('Niche removed')
            fetchNiches()
        } catch {
            toast.error('Failed to delete niche')
        }
    }

    const toggleStatus = async (niche: Niche) => {
        try {
            await fetch('/api/niches', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id: niche.id,
                    status: niche.status === 'active' ? 'paused' : 'active',
                }),
            })
            toast.success('Status updated')
            fetchNiches()
        } catch {
            toast.error('Failed to update status')
        }
    }

    const colorClasses = [
        'bg-blue-500', 'bg-green-600', 'bg-amber-600',
        'bg-red-700', 'bg-purple-600', 'bg-green-700'
    ]

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 p-6">
                <div className="mb-6">
                    <h1 className="text-xl font-medium text-gray-900">Niches</h1>
                    <p className="text-sm text-gray-500 mt-1">Manage your content categories</p>
                </div>
                <div className="bg-white border border-gray-100 rounded-xl p-5 mb-5">
                    <div className="text-sm font-medium text-gray-900 mb-4">Add new niche</div>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="text-xs text-gray-500 block mb-1.5">Niche name</label>
                            <input
                                value={form.name}
                                onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                                placeholder="e.g. English Learning, Tech & AI"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500 block mb-1.5">Posting time</label>
                            <input
                                type="time"
                                value={form.posting_time}
                                onChange={e => setForm(prev => ({ ...prev, posting_time: e.target.value }))}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
                            />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="text-xs text-gray-500 block mb-1.5">Platforms</label>
                        <div className="flex gap-2 flex-wrap">
                            {PLATFORMS.map(p => (
                                <button
                                    key={p}
                                    onClick={() => togglePlatform(p)}
                                    className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${form.platforms.includes(p)
                                            ? 'bg-gray-900 text-white border-gray-900'
                                            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
                                        }`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="text-xs text-gray-500 block mb-1.5">Topics (comma separated)</label>
                        <input
                            value={form.topics}
                            onChange={e => setForm(prev => ({ ...prev, topics: e.target.value }))}
                            placeholder="Grammar tips, Vocabulary, Speaking skills"
                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
                        />
                    </div>
                    <button
                        onClick={addNiche}
                        disabled={saving}
                        className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm hover:bg-gray-700 transition-colors disabled:opacity-50"
                    >
                        {saving ? 'Adding...' : 'Add niche'}
                    </button>
                </div>
                <div className="text-sm font-medium text-gray-900 mb-3">Your niches</div>
                {loading ? (
                    <div className="text-sm text-gray-400">Loading...</div>
                ) : niches.length === 0 ? (
                    <div className="bg-white border border-gray-100 rounded-xl p-8 text-center text-sm text-gray-400">
                        No niches yet — add your first one above!
                    </div>
                ) : (
                    niches.map(niche => (
                        <div key={niche.id} className="bg-white border border-gray-100 rounded-xl p-4 mb-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`w-3 h-3 rounded-full ${colorClasses[niche.color] || 'bg-gray-400'}`} />
                                    <div>
                                        <div className="text-sm font-medium text-gray-900">{niche.name}</div>
                                        {niche.topics.length > 0 && (
                                            <div className="text-xs text-gray-400 mt-0.5">{niche.topics.join(' · ')}</div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {niche.platforms.map(p => (
                                        <span key={p} className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-500">{p}</span>
                                    ))}
                                    <button
                                        onClick={() => toggleStatus(niche)}
                                        className={`text-xs px-3 py-1 rounded-lg border transition-colors ${niche.status === 'active'
                                                ? 'border-green-200 text-green-600 hover:bg-green-50'
                                                : 'border-amber-200 text-amber-600 hover:bg-amber-50'
                                            }`}
                                    >
                                        {niche.status === 'active' ? 'Active' : 'Paused'}
                                    </button>
                                    <button
                                        onClick={() => deleteNiche(niche.id)}
                                        className="text-xs px-3 py-1 rounded-lg border border-red-200 text-red-500 hover:bg-red-50 transition-colors"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </main>
        </div>
    )
}