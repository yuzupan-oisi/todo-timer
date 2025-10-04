
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CreateTaskForm from '@/components/CreateTaskForm'; // このコンポーネントはまだ存在しない
import { Category } from '@/lib/types';

// fetchをグローバルにモックする
global.fetch = jest.fn();

describe('CreateTaskForm', () => {
  const mockOnTaskCreated = jest.fn();
  const mockCategories: Category[] = [
    { id: 1, name: 'カテゴリーA' },
    { id: 2, name: 'カテゴリーB' },
  ];

  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
    mockOnTaskCreated.mockClear();
  });

  test('正常系: タスクが正常に作成される', async () => {
    // Arrange
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 1, title: '新しいタスク', category_id: 1 }),
    });

    render(<CreateTaskForm categories={mockCategories} onTaskCreated={mockOnTaskCreated} />);

    const input = screen.getByPlaceholderText('新しいタスク名');
    const select = screen.getByRole('combobox');
    const button = screen.getByRole('button', { name: '作成' });

    // Act
    fireEvent.change(input, { target: { value: '新しいタスク' } });
    fireEvent.change(select, { target: { value: '1' } });
    fireEvent.click(button);

    // Assert
    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(1);
    });
    expect(fetch).toHaveBeenCalledWith('/api/tasks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title: '新しいタスク', category_id: 1 }),
    });
    await waitFor(() => {
      expect(mockOnTaskCreated).toHaveBeenCalledTimes(1);
    });
  });

  test('異常系: タスク名が空のまま作成しようとする', async () => {
    // Arrange
    render(<CreateTaskForm categories={mockCategories} onTaskCreated={mockOnTaskCreated} />);
    const button = screen.getByRole('button', { name: '作成' });

    // Act
    fireEvent.click(button);

    // Assert
    await waitFor(() => {
        const errorMessage = screen.getByText('タスク名は必須です');
        expect(errorMessage).toBeInTheDocument();
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(mockOnTaskCreated).not.toHaveBeenCalled();
  });

  test('異常系: カテゴリーが未選択のまま作成しようとする', async () => {
    // Arrange
    render(<CreateTaskForm categories={mockCategories} onTaskCreated={mockOnTaskCreated} />);
    const input = screen.getByPlaceholderText('新しいタスク名');
    const button = screen.getByRole('button', { name: '作成' });

    // Act
    fireEvent.change(input, { target: { value: 'タスクだけ入力' } });
    fireEvent.click(button);

    // Assert
    await waitFor(() => {
        const errorMessage = screen.getByText('カテゴリーを選択してください');
        expect(errorMessage).toBeInTheDocument();
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(mockOnTaskCreated).not.toHaveBeenCalled();
  });
});
