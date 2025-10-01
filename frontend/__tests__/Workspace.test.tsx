import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event'; // インポート
import Workspace from '@/components/Workspace';
import { Category } from '@/lib/types';

const mockCategories: Category[] = [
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
        elapsed_time: 1800,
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
        elapsed_time: 0,
      },
    ],
    total_tasks: 2,
    completed_tasks: 1,
    total_elapsed_time: 1800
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
        elapsed_time: 0,
      },
    ],
    total_tasks: 1,
    completed_tasks: 0,
    total_elapsed_time: 0
  },
];

global.fetch = jest.fn();

describe('Workspace', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  it('APIからデータを取得してカテゴリーとタスクを表示し、完了済みタスクを展開できる', async () => {
    const user = userEvent.setup(); // userEventのセットアップ
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockCategories,
    });

    render(<Workspace />);

    // カテゴリー名が表示されるのを待つ
    await screen.findByText('仕事');
    expect(screen.getByText('学習')).toBeInTheDocument();
    
    // 未完了タスクが表示されていることを確認
    expect(screen.getByText('設計')).toBeInTheDocument();

    // 「完了」ヘッダーをクリックしてアコーディオンを開く
    const completedHeader = screen.getByText('完了');
    await user.click(completedHeader);

    // 完了済みタスク「要件定義」が表示されるのを待つ
    await screen.findByText('要件定義');
  });

  it('APIから空のデータを取得した場合、何も表示しない', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    });

    render(<Workspace />);

    await waitFor(() => {
      expect(screen.queryByText('仕事')).not.toBeInTheDocument();
    });
  });

  it('APIの取得に失敗した場合、エラーメッセージを表示する', async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error('API error'));

    render(<Workspace />);

    await waitFor(() => {
      expect(screen.getByText('エラー: API error')).toBeInTheDocument();
    });
  });
});
