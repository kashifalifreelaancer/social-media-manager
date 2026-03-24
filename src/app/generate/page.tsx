'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'
import { Niche, PLATFORMS, DAYS } from '@/lib/types'
import toast from 'react-hot-toast'

export default function GeneratePage() {
    const [niches, setNiches] = useState<Niche[]>([])
    const [selectedNiche, setSelectedNiche] = useState<Niche | null>(null)
    const [platform, setPlatform] = useState('Instagram')
    const [topic, setTopic] = useState('')
    const [loading, setLoading] = useState(false)
    const [weekLoading, setWeekLoading] = useState(false)
    const [result, setResult] = useState('')
    const [weekResult, setWeekResult] = useState<Record<string, string>>({})
    const [copied, setCopied] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState<'single' | 'weekly'>('single')

    useEffect(() => {
        fetch('/api/niches')
            .then(r => r.json())
            .then(data => {
                if (Array.isArray(data) && data.length > 0) {
                    setNiches(data)
                    setSelectedNiche(data[0])
                }
            })
    }, [])

    const generateSingle = async () => {
        if (!selectedNiche) return toast.error('Select a niche first')
        if (!topic.trim()) return toast.error('Enter a topic')
        setLoading(true)
        setResult('')
        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'single',
                    niche: selectedNiche.name,
                    platform,
                    topic,
                }),
            })
            const data = await res.json()
            setResult(data.post || '')
        } catch {
            toast.error('Failed to generate post')
        } finally {
            setLoading(false)
        }
    }

    const generateWeekly = async () => {
        if (!selectedNiche) return toast.error('Select a niche first')
        if (!topic.trim()) return toast.error('Enter a topic')
        setWeekLoading(true)
        setWeekResult({})
        try {
            const res = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'weekly',
                    niche: selectedNiche.name,
                    platform,
                    topic,
                }),
            })
            const data = await res.json()
            setWeekResult(data.posts || {})
        } catch {
            toast.error('Failed to generate weekly posts')
        } finally {
            setWeekLoading(false)
        }
    }

    const savePost = async (content: string, day?: string) => {
        if (!selectedNiche) return
        try {
            await fetch('/api/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    niche_id: selectedNiche.id,
                    platform,
                    topic,
                    caption: content,
                    slides: [],
                    day: day || new Date().toLocaleDateString('en-US', { weekday: 'long' }),
                }),
            })
            toast.success(day ? `${day} post saved!` : 'Post saved to calendar!')
        } catch {
            toast.error('Failed to save post')
        }
    }

    const saveAllWeekly = async () => {
        for (const day of DAYS) {
            if (weekResult[day]) await savePost(weekResult[day], day)
        }
        toast.success('All 7 posts saved to calendar!')
    }

    const copy = (text: string, key: string) => {
        navigator.clipboard.writeText(text)
        setCopied(key)
        toast.success('Copied!')
        setTimeout(() => setCopied(null), 2000)
    }

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 p-6">
                <div className="mb-6">
                    <h1 className="text-xl font-medium text-gray-900">Generate Post</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        AI-powered content for your niches
                    </p>
                </div>

                <div className="flex gap-2 mb-5">
                    {(['single', 'weekly'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-4 py-2 rounded-lg text-sm border transition-colors ${activeTab === tab
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'
                                }`}
                        >
                            {tab === 'single' ? 'Single post' : 'Full week'}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-5">
                    <div>
                        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
                            <div className="text-sm font-medium text-gray-900 mb-3">
                                Select niche
                            </div>
                            <div className="flex flex-col gap-2">
                                {niches.map(n => (
                                    <button
                                        key={n.id}
                                        onClick={() => setSelectedNiche(n)}
                                        className={`text-left px-3 py-2.5 rounded-lg border text-sm transition-colors ${selectedNiche?.id === n.id
                                            ? 'border-gray-900 bg-gray-50 font-medium'
                                            : 'border-gray-100 hover:border-gray-300'
                                            }`}
                                    >
                                        {n.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white border border-gray-100 rounded-xl p-5">
                            <div className="text-sm font-medium text-gray-900 mb-3">
                                Platform
                            </div>
                            <div className="flex gap-2 flex-wrap mb-4">
                                {PLATFORMS.map(p => (
                                    <button
                                        key={p}
                                        onClick={() => setPlatform(p)}
                                        className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${platform === p
                                            ? 'bg-gray-900 text-white border-gray-900'
                                            : 'text-gray-500 border-gray-200 hover:border-gray-400'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>

                            <div className="mb-4">
                                <label className="text-xs text-gray-500 block mb-1.5">
                                    Topic or idea
                                </label>
                                <textarea
                                    value={topic}
                                    onChange={e => setTopic(e.target.value)}
                                    placeholder="e.g. 5 common English mistakes to avoid..."
                                    rows={3}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400 resize-none"
                                />
                            </div>

                            {selectedNiche?.topics.length ? (
                                <div className="mb-4">
                                    <div className="text-xs text-gray-400 mb-2">
                                        Quick topics:
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {selectedNiche.topics.map(t => (
                                            <button
                                                key={t}
                                                onClick={() => setTopic(t)}
                                                className="text-xs px-2.5 py-1 border border-gray-200 rounded-full text-gray-500 hover:border-gray-400 transition-colors"
                                            >
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : null}

                            <div className="flex gap-2">
                                {activeTab === 'single' ? (
                                    <button
                                        onClick={generateSingle}
                                        disabled={loading}
                                        className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm hover:bg-gray-700 transition-colors disabled:opacity-50"
                                    >
                                        {loading ? 'Generating...' : 'Generate post'}
                                    </button>
                                ) : (
                                    <button
                                        onClick={generateWeekly}
                                        disabled={weekLoading}
                                        className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm hover:bg-gray-700 transition-colors disabled:opacity-50"
                                    >
                                        {weekLoading ? 'Generating 7 posts...' : 'Generate full week'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        {activeTab === 'single' && result && (
                            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                                <div className="flex justify-between items-center px-5 py-3 border-b border-gray-100">
                                    <span className="text-sm font-medium text-gray-900">
                                        {platform} post
                                    </span>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => copy(result, 'single')}
                                            className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50"
                                        >
                                            {copied === 'single' ? '✓ Copied' : 'Copy'}
                                        </button>
                                        <button
                                            onClick={() => savePost(result)}
                                            className="text-xs px-3 py-1.5 bg-gray-900 text-white rounded-lg hover:bg-gray-700"
                                        >
                                            Save to calendar
                                        </button>
                                    </div>
                                </div>
                                <pre className="p-5 text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
                                    {result}
                                </pre>
                            </div>
                        )}

                        {activeTab === 'weekly' && Object.keys(weekResult).length > 0 && (
                            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                                <div className="flex justify-between items-center px-5 py-3 border-b border-gray-100">
                                    <span className="text-sm font-medium text-gray-900">
                                        Full week — {platform}
                                    </span>
                                    <button
                                        onClick={saveAllWeekly}
                                        className="text-xs px-3 py-1.5 bg-gray-900 text-white rounded-lg hover:bg-gray-700"
                                    >
                                        Save all to calendar
                                    </button>
                                </div>
                                <div className="divide-y divide-gray-50">
                                    {DAYS.map(day => weekResult[day] ? (
                                        <div key={day} className="p-4">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                                    {day}
                                                </span>
                                                <button
                                                    onClick={() => copy(weekResult[day], day)}
                                                    className="text-xs px-2.5 py-1 border border-gray-200 rounded-lg text-gray-400 hover:bg-gray-50"
                                                >
                                                    {copied === day ? '✓' : 'Copy'}
                                                </button>
                                            </div>
                                            <pre className="text-xs text-gray-600 whitespace-pre-wrap font-sans leading-relaxed">
                                                {weekResult[day]}
                                            </pre>
                                        </div>
                                    ) : null)}
                                </div>
                            </div>
                        )}

                        {activeTab === 'single' && !result && !loading && (
                            <div className="bg-white border border-gray-100 rounded-xl p-8 text-center text-sm text-gray-400">
                                Your generated post will appear here
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    )
}