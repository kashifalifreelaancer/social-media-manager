import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
    try {
        const { data, error } = await supabase
            .from('settings')
            .select('*')
            .single()

        if (error && error.code !== 'PGRST116') throw error
        return NextResponse.json(data || {})
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to fetch settings' },
            { status: 500 }
        )
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json()

        const { data: existing } = await supabase
            .from('settings')
            .select('id')
            .single()

        let data, error

        if (existing) {
            const result = await supabase
                .from('settings')
                .update(body)
                .eq('id', existing.id)
                .select()
                .single()
            data = result.data
            error = result.error
        } else {
            const result = await supabase
                .from('settings')
                .insert([body])
                .select()
                .single()
            data = result.data
            error = result.error
        }

        if (error) throw error
        return NextResponse.json(data)
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to save settings' },
            { status: 500 }
        )
    }
}