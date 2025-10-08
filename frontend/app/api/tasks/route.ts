import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { TaskCreate } from '@/lib/types'

const API_URL = process.env.API_URL

/**
 * タスクを作成するAPIエンドポイント
 * @param req - NextRequestオブジェクト
 * @returns 作成されたタスク、またはエラーレスポンス
 */
export async function POST(req: NextRequest) {
  if (!API_URL) {
    console.error('API_URL is not defined')
    return NextResponse.json(
      {
        code: 'SERVER_CONFIGURATION_ERROR',
        message: 'サーバーの設定にエラーがあります。',
      },
      { status: 500 },
    )
  }

  try {
    const taskData: TaskCreate = await req.json()

    const res = await fetch(`${API_URL}/api/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(taskData),
    })

    if (!res.ok) {
      // バックエンドからのエラーレスポンスをそのまま転送する
      const errorData = await res.json()
      console.error('Error from backend API:', errorData)
      return NextResponse.json(errorData, { status: res.status })
    }

    const data = await res.json()
    return NextResponse.json(data, { status: 201 })
  } catch (error) {
    console.error('Error in /api/tasks POST:', error)
    return NextResponse.json(
      {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'リクエストの処理中に予期せぬエラーが発生しました。',
      },
      { status: 500 },
    )
  }
}
