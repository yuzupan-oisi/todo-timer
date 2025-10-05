import { NextResponse, NextRequest } from 'next/server';
import type { Category } from '@/lib/types';

const API_URL = process.env.API_URL;

export async function GET() {
  if (!API_URL) {
    console.error('API_URL is not defined');
    return NextResponse.json(
      { message: 'Server configuration error' },
      { status: 500 }
    );
  }

  try {
    const res = await fetch(`${API_URL}/api/categories`, {
      cache: 'no-store',
    });

    if (!res.ok) {
      // バックエンドからのエラーレスポンスをそのまま転送する
      const errorData = await res.json();
      console.error('Error from backend API:', errorData);
      return NextResponse.json(errorData, { status: res.status });
    }

    const data: Category[] = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error in /api/categories GET:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'An internal server error occurred', error: errorMessage },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!API_URL) {
    console.error('API_URL is not defined');
    return NextResponse.json(
      { message: 'Server configuration error' },
      { status: 500 }
    );
  }

  try {
    const categoryData = await req.json();

    const res = await fetch(`${API_URL}/api/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(categoryData),
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.error('Error from backend API:', errorData);
      return NextResponse.json(errorData, { status: res.status });
    }

    const data = await res.json();
    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    console.error('Error in /api/categories POST:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json(
      { message: 'An internal server error occurred', error: errorMessage },
      { status: 500 }
    );
  }
}