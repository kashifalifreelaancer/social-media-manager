'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'
import { Post } from '@/lib/types'
import toast from 'react-hot-toast'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export default function CalendarPage() {
    const [posts, setPosts] = useState<Post[]>([])
    const [loading, setLoading] = useState(true)
    const [copied, setCopied] = useState<string | null>(null)

    useEffect(() => {
        fetchPosts()
    }, [])

    const fetchPosts = async () => {
        try {
            const res = await fetch('/api/posts')
            const data = await res.json()
            setPosts(Array.isArray(data) ? data : [])
        } catch {
            toast.error('Failed to load posts')
        } finally {
            setLoading(false)
        }
    }

    const deletePost = async (id: string) => {
        try {
            await fetch(`/api/posts?id=${id}`, { method: 'DELETE' })
            toast.success('Post deleted')
            fetchPosts()
        } catch {
            toast.error('Failed to delete post')
        }
    }

    const copy = (text: string, id: string) => {
        navigator.clipboard.writeText(text)
        setCopied(id)
        toast.success('Copied!')
        setTimeout(() => setCopied(null), 2000)
    }

    const getPostsByDay = (day: string) => {
        return posts.filter(p => {
            const d = new Date(p.created_at)
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
            return days[d.getDay()] === day
        })
    }

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 p-6">
                <div className="mb-6">
                    <h1 className="text-xl font-medium text-gray-900">Content Calendar</h1>
                    <p className="text-sm text-gray-500 mt-1">{posts.length} posts total</p>
                </div>
                {loading ? (
                    <div className="text-sm text-gray-400">Loading...</div>
                ) : (
                    <>
                        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-5">
                            <div className="flex justify-between items-center mb-4">
                                <div className="text-sm font-medium text-gray-900">This week</div>
                                <a href="/generate" className="text-xs px-3 py-1.5 bg-gray-900 text-white rounded-lg hover:bg-gray-700">Add post</a>
                            </div>
                            <div className="grid grid-cols-7 gap-2">
                                {DAYS.map(day => {
                                    const dayPosts = getPostsByDay(day)
                                    return (
                                        <div key={day}>
                                            <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                                                {day.slice(0, 3)}
                                            </div>
                                            {dayPosts.length === 0 ? (
                                                <a href="/generate" className="border border-dashed border-gray-200 rounded-lg p-2 min-h-24 flex items-center justify-center text-gray-300 hover:border-gray-400 transition-colors block">+</a>
                                            ) : (
                                                dayPosts.slice(0, 2).map(p => (
                                                    <div key={p.id} className="border border-green-200 bg-green-50 rounded-lg p-2 mb-1.5">
                                                        <div className="flex justify-between items-start mb-1">
                                                            <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded">{p.platform}</span>
                                                            <button onClick={() => deletePost(p.id)} className="text-green-400 hover:text-red-500 text-xs">x</button>
                                                        </div>
                                                        <div className="text-xs text-green-800 leading-relaxed">{p.caption?.slice(0, 100)}</div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                        {posts.length === 0 && (
                            <div className="bg-white border border-gray-100 rounded-xl p-10 text-center">
                                <div className="text-sm text-gray-400 mb-3">No posts yet</div>
                                <a href="/generate" className="text-sm px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-700">Generate your first post</a>
                            </div>
                        )}
                        {posts.length > 0 && (
                            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden mt-4">
                                <div className="px-5 py-3 border-b border-gray-100">
                                    <div className="text-sm font-medium text-gray-900">All posts</div>
                                </div>
                                <div className="divide-y divide-gray-50">
                                    {posts.map(p => (
                                        <div key={p.id} className="p-4 flex gap-4 items-start">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className="text-xs px-2 py-0.5 bg-gray-100 rounded-full text-gray-500">{p.platform}</span>
                                                    <span className="text-xs text-gray-400">{p.topic}</span>
                                                </div>
                                                <div className="text-sm text-gray-600 leading-relaxed">{p.caption?.slice(0, 200)}</div>
                                            </div>
                                            <div className="flex gap-2 shrink-0">
                                                <button onClick={() => copy(p.caption, p.id)} className="text-xs px-3 py-1.5 border border-gray-200 rounded-lg text-gray-500 hover:bg-gray-50">
                                                    {copied === p.id ? 'Copied' : 'Copy'}
                                                </button>
                                                <button onClick={() => deletePost(p.id)} className="text-xs px-3 py-1.5 border border-red-200 text-red-500 rounded-lg hover:bg-red-50">
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </main>
        </div>
    )
}