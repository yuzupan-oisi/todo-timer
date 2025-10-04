import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CreateTaskForm from '@/components/CreateTaskForm'; // このコンポーネントはまだ存在しない

// fetchをグローバルにモックする
global.fetch = jest.fn();

describe('CreateTaskForm', () => {
  const mockOnTaskCreated = jest.fn();
  const categoryId = 1;

  beforeEach(() => {
    (fetch as jest.Mock).mockClear();
    mockOnTaskCreated.mockClear();
  });

  test('正常系: タスクが正常に作成される', async () => {
    // Arrange
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 1, title: '新しいタスク', category_id: categoryId }),
    });

    render(<CreateTaskForm categoryId={categoryId} onTaskCreated={mockOnTaskCreated} />);

    const input = screen.getByPlaceholderText('新しいタスク名');
    const button = screen.getByRole('button', { name: '作成' });

    // Act
    fireEvent.change(input, { target: { value: '新しいタスク' } });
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
      body: JSON.stringify({ title: '新しいタスク', category_id: categoryId }),
    });
    await waitFor(() => {
      expect(mockOnTaskCreated).toHaveBeenCalledTimes(1);
    });
  });

  test('異常系: タスク名が空のまま作成しようとする', async () => {
    // Arrange
    render(<CreateTaskForm categoryId={categoryId} onTaskCreated={mockOnTaskCreated} />);
    const input = screen.getByPlaceholderText('新しいタスク名');
    const button = screen.getByRole('button', { name: '作成' });

    // Act
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.click(button);

    // Assert
    await waitFor(() => {
        const errorMessage = screen.getByText('タスク名は必須です');
        expect(errorMessage).toBeInTheDocument();
    });
    expect(fetch).not.toHaveBeenCalled();
    expect(mockOnTaskCreated).not.toHaveBeenCalled();
  });

  test('異常系: API通信が失敗する', async () => {
    // Arrange
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
    });

    render(<CreateTaskForm categoryId={categoryId} onTaskCreated={mockOnTaskCreated} />);

    const input = screen.getByPlaceholderText('新しいタスク名');
    const button = screen.getByRole('button', { name: '作成' });

    // Act
    fireEvent.change(input, { target: { value: 'APIエラータスク' } });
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
        body: JSON.stringify({ title: 'APIエラータスク', category_id: categoryId }),
      });

    await waitFor(() => {
      const errorMessage = screen.getByText('作成に失敗しました');
      expect(errorMessage).toBeInTheDocument();
    });
    expect(mockOnTaskCreated).not.toHaveBeenCalled();
  });
});