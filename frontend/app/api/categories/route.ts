import { NextResponse } from 'next/server'
import type { Category } from '@/lib/types'

export async function GET() {
  try {
    const res = await fetch('http://backend:8000/api/categories', {
      cache: 'no-store',
    })

    if (!res.ok) {
      throw new Error('Failed to fetch categories from backend')
    }

    const data: Category[] = await res.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error in /api/categories:', error)
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred'
    return NextResponse.json({ message: errorMessage }, { status: 500 })
  }
}
