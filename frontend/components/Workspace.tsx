"use client";
// frontend/components/Workspace.tsx

import React from "react";
import CategoryList from "./CategoryList";
import CreateCategoryButton from "./CreateCategoryButton";
import CompletedTaskItem from "./CompletedTaskItem";
import CompletedTaskList from "./CompletedTaskList";
import CompletedTaskHeader from "./CompletedTaskHeader";
import CompletedTaskSection from "./CompletedTaskSection";
import TrashItem from "./TrashItem";
import TrashList from "./TrashList";
import TrashHeader from "./TrashHeader";
import TrashSection from "./TrashSection";
import CurrentTaskDisplay from "./CurrentTaskDisplay";
import TimerDisplay from "./TimerDisplay";
import TimerControls from "./TimerControls";
import Timer from "./Timer";
import { IconButton } from './ui/icon-button';

interface Task {
  id: number;
  title: string;
  category_id: number;
}

interface Category {
  id: number;
  name: string;
  tasks: Task[];
}

const CategorySection: React.FC<{ categories: Category[] }> = ({
  categories,
}) => (
  <div className="inline-block">
    <div className="flex items-start gap-2 p-4">
      <IconButton iconName="library_add" className="mt-2"/>
      <CategoryList categories={categories} />
    </div>
  </div>
);

const TaskPanel: React.FC<{ categories: Category[] }> = ({ categories }) => (
  <div className="bg-theme-background w-2/3 border-r border-border overflow-y-auto">
    <CategorySection categories={categories} />
  </div>
);

const SidePanel = () => (
  <div className="bg-side-panel-background w-1/3 p-4 overflow-y-auto">
    <h2 className="text-lg font-semibold mb-4">SidePanel</h2>
    <div className="border border-gray-700 p-2 space-y-4">
      <CurrentTaskDisplay />
      <Timer />
    </div>
  </div>
);

interface WorkspaceProps {
  categories: Category[];
}

const Workspace: React.FC<WorkspaceProps> = ({ categories }) => {
  return (
    <main className="flex flex-1 overflow-hidden">
      <TaskPanel categories={categories} />
      <SidePanel />
    </main>
  );
};

export default Workspace;