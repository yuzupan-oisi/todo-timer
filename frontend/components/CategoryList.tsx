"use client";

import React from "react";
import CategoryItem from "./CategoryItem"; // CategoryItemをインポート

interface Task {
  id: number;
  title: string; // CategoryItemに渡すタスクの型に合わせる
  category_id: number; // Add category_id
}

interface Category {
  id: number;
  name: string;
  tasks: Task[]; // CategoryItemに渡すタスクの型に合わせる
}

interface CategoryListProps {
  categories: Category[];
}

const CategoryList: React.FC<CategoryListProps> = ({ categories }) => {
  return (
    <div className="flex items-start space-x-1 border border-gray-700 p-2 ml-4">
      {categories.length === 0 ? (
        <p>カテゴリーがありません。</p> // 日本語のメッセージに変更
      ) : (
        categories.map((category) => (
          <CategoryItem key={category.id} category={category} />
        ))
      )}
    </div>
  );
};

export default CategoryList;
