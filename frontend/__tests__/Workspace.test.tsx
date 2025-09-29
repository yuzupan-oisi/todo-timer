import { render, screen, waitFor } from '@testing-library/react';
import Workspace from '@/components/Workspace';
import { mockCategories } from '@/__tests__/mocks/data';

global.fetch = jest.fn();

describe('Workspace', () => {
  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
  });

  it('APIからデータを取得してカテゴリーとタスクを表示する', async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockCategories,
    });

    render(<Workspace />);

    await waitFor(() => {
      expect(screen.getByText('仕事')).toBeInTheDocument();
      expect(screen.getByText('学習')).toBeInTheDocument();
      expect(screen.getByText('要件定義')).toBeInTheDocument();
    });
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
      expect(screen.getByText('データの読み込みに失敗しました。')).toBeInTheDocument();
    });
  });
});
