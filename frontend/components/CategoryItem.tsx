"use client";
// frontend/components/CategoryItem.tsx

import React from "react";
import TaskList from "./TaskList";
import CompletedTaskSection from "./CompletedTaskSection"; // Import CompletedTaskSection
import TrashSection from "./TrashSection"; // Import TrashSection

interface Task {
  id: number;
  title: string; // TaskListに渡すタスクの型に合わせる
  category_id: number; // Add category_id
}

interface CategoryItemProps {
  category: {
    id: number;
    name: string;
    tasks: Task[]; // TaskListに渡すタスクの型に合わせる
  };
}

const CategoryItem: React.FC<CategoryItemProps> = ({ category }) => {
  return (
    <div className="border border-gray-700 p-2 ml-8 mt-2">
      <p>{category.name}</p>
      <TaskList tasks={category.tasks} />
      <CompletedTaskSection /> {/* Render CompletedTaskSection */}
      <TrashSection /> {/* Render TrashSection */}
    </div>
  );
};

export default CategoryItem;
