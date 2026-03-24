'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'
import toast from 'react-hot-toast'

export default function SettingsPage() {
    const [saving, setSaving] = useState(false)
    const [loading, setLoading] = useState(true)
    const [form, setForm] = useState({
        channel_name: '',
        logo_url: '',
        logo_position: 'both',
        groq_api_key: '',
        google_api_key: '',
        youtube_api_key: '',
        buffer_token: '',
    })

    useEffect(() => {
        fetch('/api/settings')
            .then(r => r.json())
            .then(data => {
                if (data && data.id) setForm(data)
            })
            .finally(() => setLoading(false))
    }, [])

    const save = async () => {
        setSaving(true)
        try {
            const res = await fetch('/api/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            })
            if (!res.ok) throw new Error()
            toast.success('Settings saved!')
        } catch {
            toast.error('Failed to save settings')
        } finally {
            setSaving(false)
        }
    }

    const fields = [
        {
            section: 'Branding',
            items: [
                {
                    key: 'channel_name',
                    label: 'Channel name / @handle',
                    placeholder: '@YourChannelName',
                    type: 'text',
                },
                {
                    key: 'logo_url',
                    label: 'Logo URL',
                    placeholder: 'https://yoursite.com/logo.png',
                    type: 'text',
                },
            ],
        },
        {
            section: 'API Keys',
            items: [
                {
                    key: 'groq_api_key',
                    label: 'Groq API Key',
                    placeholder: 'gsk_...',
                    type: 'password',
                },
                {
                    key: 'google_api_key',
                    label: 'Google API Key (Gemini + Imagen)',
                    placeholder: 'AIza...',
                    type: 'password',
                },
                {
                    key: 'youtube_api_key',
                    label: 'YouTube Data API Key',
                    placeholder: 'AIza...',
                    type: 'password',
                },
                {
                    key: 'buffer_token',
                    label: 'Buffer Access Token',
                    placeholder: 'buffer_token_...',
                    type: 'password',
                },
            ],
        },
    ]

    return (
        <div className="flex min-h-screen bg-gray-50">
            <Sidebar />
            <main className="flex-1 p-6">
                <div className="mb-6">
                    <h1 className="text-xl font-medium text-gray-900">Settings</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Configure your app preferences and API keys
                    </p>
                </div>

                {loading ? (
                    <div className="text-sm text-gray-400">Loading...</div>
                ) : (
                    <>
                        {fields.map(section => (
                            <div
                                key={section.section}
                                className="bg-white border border-gray-100 rounded-xl p-5 mb-4"
                            >
                                <div className="text-sm font-medium text-gray-900 mb-4">
                                    {section.section}
                                </div>
                                {section.items.map(field => (
                                    <div key={field.key} className="mb-4">
                                        <label className="text-xs text-gray-500 block mb-1.5">
                                            {field.label}
                                        </label>
                                        <input
                                            type={field.type}
                                            value={form[field.key as keyof typeof form]}
                                            onChange={e =>
                                                setForm(prev => ({
                                                    ...prev,
                                                    [field.key]: e.target.value,
                                                }))
                                            }
                                            placeholder={field.placeholder}
                                            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-gray-400"
                                        />
                                    </div>
                                ))}
                            </div>
                        ))}

                        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
                            <div className="text-sm font-medium text-gray-900 mb-4">
                                Logo position
                            </div>
                            <div className="flex gap-2">
                                {[
                                    { value: 'both', label: 'Both corners' },
                                    { value: 'top-left', label: 'Top left only' },
                                    { value: 'bottom-right', label: 'Bottom right only' },
                                ].map(opt => (
                                    <button
                                        key={opt.value}
                                        onClick={() =>
                                            setForm(prev => ({ ...prev, logo_position: opt.value }))
                                        }
                                        className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${form.logo_position === opt.value
                                            ? 'bg-gray-900 text-white border-gray-900'
                                            : 'text-gray-500 border-gray-200 hover:border-gray-400'
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="bg-white border border-gray-100 rounded-xl p-5 mb-4">
                            <div className="text-sm font-medium text-gray-900 mb-2">
                                Platform status
                            </div>
                            <div className="text-xs text-gray-400 mb-3">
                                All platforms connected via Buffer
                            </div>
                            {['Instagram', 'Facebook', 'TikTok', 'LinkedIn', 'X'].map(p => (
                                <div
                                    key={p}
                                    className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0"
                                >
                                    <span className="text-sm text-gray-700">{p}</span>
                                    <span className="text-xs px-2 py-0.5 bg-green-50 text-green-600 rounded-full border border-green-200">
                                        Via Buffer ✓
                                    </span>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={save}
                            disabled={saving}
                            className="bg-gray-900 text-white px-6 py-2.5 rounded-lg text-sm hover:bg-gray-700 transition-colors disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : 'Save settings'}
                        </button>
                    </>
                )}
            </main>
        </div>
    )
}