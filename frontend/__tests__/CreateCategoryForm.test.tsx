
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CreateCategoryForm from '@/components/CreateCategoryForm'; // このコンポーネントはまだ存在しない

// fetchをグローバルにモックする
global.fetch = jest.fn();

describe('CreateCategoryForm', () => {
  const mockOnCategoryCreated = jest.fn();

  beforeEach(() => {
    // 各テストの前にモックをクリアする
    (fetch as jest.Mock).mockClear();
    mockOnCategoryCreated.mockClear();
  });

  test('正常系: カテゴリーが正常に作成される', async () => {
    // Arrange
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 1, name: '新しいカテゴリー' }),
    });

    render(<CreateCategoryForm onCategoryCreated={mockOnCategoryCreated} />);

    const input = screen.getByPlaceholderText('新しいカテゴリー名');
    const button = screen.getByRole('button', { name: '作成' });

    // Act
    fireEvent.change(input, { target: { value: '新しいカテゴリー' } });
    fireEvent.click(button);

    // Assert
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(1);
    });
    expect(fetch).toHaveBeenCalledWith('/api/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: '新しいカテゴリー' }),
    });
    await waitFor(() => {
      expect(mockOnCategoryCreated).toHaveBeenCalledTimes(1);
    });
  });

  test('異常系: カテゴリー名が空のまま作成しようとする', async () => {
    // Arrange
    render(<CreateCategoryForm onCategoryCreated={mockOnCategoryCreated} />);
    const input = screen.getByPlaceholderText('新しいカテゴリー名');
    const button = screen.getByRole('button', { name: '作成' });

    // Act
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.click(button);

    // Assert
    await waitFor(() => {
        const errorMessage = screen.getByText('カテゴリー名は必須です');
        expect(errorMessage).toBeInTheDocument();
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(mockOnCategoryCreated).not.toHaveBeenCalled();
  });

  test('異常系: API通信が失敗する', async () => {
    // Arrange
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    render(<CreateCategoryForm onCategoryCreated={mockOnCategoryCreated} />);

    const input = screen.getByPlaceholderText('新しいカテゴリー名');
    const button = screen.getByRole('button', { name: '作成' });

    // Act
    fireEvent.change(input, { target: { value: 'APIエラー' } });
    fireEvent.click(button);

    // Assert
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(1);
    });
    expect(fetch).toHaveBeenCalledWith('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name: 'APIエラー' }),
      });

    await waitFor(() => {
      const errorMessage = screen.getByText('作成に失敗しました');
      expect(errorMessage).toBeInTheDocument();
    });
    expect(mockOnCategoryCreated).not.toHaveBeenCalled();
  });
});
