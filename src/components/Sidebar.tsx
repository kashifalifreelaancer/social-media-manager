'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
    { href: '/', label: 'Dashboard', icon: '▦' },
    { href: '/niches', label: 'Niches', icon: '◎' },
    { href: '/channels', label: 'YouTube Channels', icon: '▶' },
    { href: '/generate', label: 'Generate Post', icon: '✦' },
    { href: '/calendar', label: 'Content Calendar', icon: '▦' },
    { href: '/settings', label: 'Settings', icon: '⚙' },
]

export default function Sidebar() {
    const pathname = usePathname()

    return (
        <div className="w-56 min-h-screen bg-white border-r border-gray-100 flex flex-col">
            <div className="p-4 border-b border-gray-100">
                <div className="text-sm font-medium text-gray-900">
                    Content Studio
                </div>
                <div className="text-xs text-gray-400 mt-1">
                    AI Social Media Manager
                </div>
            </div>

            <nav className="flex-1 py-2">
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${pathname === item.href
                                ? 'bg-gray-50 text-gray-900 font-medium'
                                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                    >
                        <span className="text-xs">{item.icon}</span>
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-100">
                <div className="text-xs text-gray-400">
                    Data saved in Supabase
                </div>
            </div>
        </div>
    )
}