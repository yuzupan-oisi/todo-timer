import { Category } from '@/lib/types';

export const mockCategories: Category[] = [
  {
    id: 1,
    name: '仕事',
    position: 1,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
    tasks: [
      {
        id: 1,
        category_id: 1,
        title: '要件定義',
        status: 'completed',
        position: 1,
        completed_at: '2023-01-01T00:30:00Z',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z',
      },
      {
        id: 2,
        category_id: 1,
        title: '設計',
        status: 'todo',
        position: 2,
        completed_at: null,
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z',
      },
    ],
  },
  {
    id: 2,
    name: '学習',
    position: 2,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2023-01-01T00:00:00Z',
    tasks: [
      {
        id: 3,
        category_id: 2,
        title: 'Reactのチュートリアル',
        status: 'doing',
        position: 1,
        completed_at: null,
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z',
      },
    ],
  },
];