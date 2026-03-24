'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'
import { Niche, Post } from '@/lib/types'

export default function Dashboard() {
    const [niches, setNiches] = useState<Niche[]>([])
    const [posts, setPosts] = useState<Post[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [nichesRes, postsRes] = await Promise.all([
                    fetch('/api/niches'),
                    fetch('/api/posts'),
                ])
                const nichesData = await nichesRes.json()
                const postsData = await postsRes.json()
                setNiches(Array.isArray(nichesData) ? nichesData : [])
                setPosts(Array.isArray(postsData) ? postsData : [])
            } catch (error) {
                console.error('Error fetching data:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    const thisWeekPosts = posts.filter(p => {
        const d = new Date(p.created_at)
        const now = new Date()
        const diff = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
        return diff <= 7
    })

    const NICHE_COLORS = [
        'bg-blue-500', 'bg-green-600', 'bg-amber-600',
        'bg-red-700', 'bg-purple-600', 'bg-green-700'
    ]

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 p-6">
                <div className="mb-6">
                    <h1 className="text-xl font-medium text-gray-900">Dashboard</h1>
                    <p className="text-sm text-gray-500 mt-1">Your content overview</p>
                </div>
                {loading ? (
                    <div className="text-sm text-gray-400">Loading...</div>
                ) : (
                    <>
                        <div className="grid grid-cols-4 gap-4 mb-6">
                            {[
                                { label: 'Total posts', value: posts.length },
                                { label: 'This week', value: thisWeekPosts.length },
                                { label: 'Active niches', value: niches.filter(n => n.status === 'active').length },
                                { label: 'Platforms', value: 3 },
                            ].map((metric) => (
                                <div key={metric.label} className="bg-gray-100 rounded-lg p-4">
                                    <div className="text-xs text-gray-500 mb-1">{metric.label}</div>
                                    <div className="text-2xl font-medium text-gray-900">{metric.value}</div>
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white border border-gray-100 rounded-xl p-4">
                                <div className="text-sm font-medium text-gray-900 mb-3">Your niches</div>
                                {niches.length === 0 ? (
                                    <div className="text-sm text-gray-400 py-4 text-center">No niches yet!</div>
                                ) : (
                                    niches.map(n => (
                                        <div key={n.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-2.5 h-2.5 rounded-full ${NICHE_COLORS[n.color] || 'bg-gray-400'}`} />
                                                <span className="text-sm text-gray-700">{n.name}</span>
                                            </div>
                                            <div className="flex gap-1">
                                                {n.platforms.map(p => (
                                                    <span key={p} className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-500">{p}</span>
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                )}
                                <a href="/niches" className="text-xs text-gray-400 hover:text-gray-600 mt-3 block">Manage niches →</a>
                            </div>
                            <div className="bg-white border border-gray-100 rounded-xl p-4">
                                <div className="text-sm font-medium text-gray-900 mb-3">Recent posts</div>
                                {posts.length === 0 ? (
                                    <div className="text-sm text-gray-400 py-4 text-center">No posts yet!</div>
                                ) : (
                                    posts.slice(0, 4).map(p => (
                                        <div key={p.id} className="py-2 border-b border-gray-50 last:border-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-500">{p.platform}</span>
                                                <span className="text-xs text-gray-400">{p.topic}</span>
                                            </div>
                                            <div className="text-xs text-gray-500 truncate">{p.caption?.slice(0, 80)}...</div>
                                        </div>
                                    ))
                                )}
                                <a href="/generate" className="text-xs text-gray-400 hover:text-gray-600 mt-3 block">Generate new post →</a>
                            </div>
                        </div>
                        <div className="bg-white border border-gray-100 rounded-xl p-4 mt-4">
                            <div className="text-sm font-medium text-gray-900 mb-3">Quick actions</div>
                            <div className="flex gap-2 flex-wrap">
                                {[
                                    { href: '/generate', label: 'Generate a post' },
                                    { href: '/niches', label: 'Add a niche' },
                                    { href: '/channels', label: 'Add YouTube channel' },
                                    { href: '/calendar', label: 'View calendar' },
                                    { href: '/settings', label: 'Settings' },
                                ].map(action => (
                                    <a key={action.href} href={action.href} className="text-sm px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
                                        {action.label}
                                    </a>
                                ))}
                            </div>
                        </div>
                    </>
                )}
            </main>
        </div>
    )
}