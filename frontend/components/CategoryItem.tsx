"use client";
// frontend/components/CategoryItem.tsx

import React from "react";
import TaskList from "./TaskList";
import CompletedTaskSection from "./CompletedTaskSection"; // Import CompletedTaskSection
import TrashSection from "./TrashSection"; // Import TrashSection
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";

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
  // ダミーデータ
  const completedTasks = 2;
  const totalTasks = category.tasks.length + completedTasks; // 仮
  const totalTime = "01:23:45"; // 仮

  return (
    <div className="bg-category-background border border-border p-2 min-w-170">
      {/* --- 追加するヘッダーここから --- */}
      <div className="mb-2">
        {/* カテゴリー名 */}
        <h4 className="text-lg font-semibold">{category.name}</h4>

        {/* 進捗とボタン */}
        <div className="flex justify-between items-center mt-1">
          {/* 右寄せ: ボタン */}
          <div>
            <Button variant="ghost" size="sm">
              <Icon name="add_task"/>
              タスクを追加
            </Button>
          </div>

          {/* 左寄せ: 進捗 */}
          <div className="flex items-center space-x-4 text-base font-medium text-primary-500">
            {/* タスク進捗 */}
            <div className="flex items-center space-x-1">
              <Icon name="done_all" />
              <span>{`${completedTasks}/${totalTasks}`}</span>
            </div>
            {/* 合計実施時間 */}
            <div className="flex items-center space-x-1">
              <Icon name="access_alarms" />
              <span>{totalTime}</span>
            </div>
          </div>
        </div>
      </div>
      {/* --- 追加するヘッダーここまで --- */}
      <TaskList tasks={category.tasks} />
      <CompletedTaskSection /> {/* Render CompletedTaskSection */}
      <TrashSection /> {/* Render TrashSection */}
    </div>
  );
};

export default CategoryItem;
