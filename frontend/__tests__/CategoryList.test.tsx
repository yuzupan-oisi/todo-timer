import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import CategoryList from '../components/CategoryList';

// ダミーの型定義
type Category = {
  id: number;
  name: string;
};

describe('CategoryList', () => {
  it('渡されたカテゴリーのリストを表示する', () => {
    const categories: Category[] = [
      { id: 1, name: '仕事' },
      { id: 2, name: 'プライベート' },
    ];
    render(<CategoryList categories={categories} />);
    expect(screen.getByText('仕事')).toBeInTheDocument();
    expect(screen.getByText('プライベート')).toBeInTheDocument();
  });

  it('カテゴリーが空の場合にメッセージを表示する', () => {
    const categories: Category[] = [];
    render(<CategoryList categories={categories} />);
    expect(screen.getByText('カテゴリーがありません')).toBeInTheDocument();
  });
});
