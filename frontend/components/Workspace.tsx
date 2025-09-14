"use client";
// frontend/components/Workspace.tsx

import React from "react";
import CategoryList from "./CategoryList";
import CreateCategoryButton from "./CreateCategoryButton"; // Import CreateCategoryButton
import CompletedTaskItem from "./CompletedTaskItem"; // Import CompletedTaskItem
import CompletedTaskList from "./CompletedTaskList"; // Import CompletedTaskList
import CompletedTaskHeader from "./CompletedTaskHeader"; // Import CompletedTaskHeader
import CompletedTaskSection from "./CompletedTaskSection"; // Import CompletedTaskSection
import TrashItem from "./TrashItem"; // Import TrashItem
import TrashList from "./TrashList"; // Import TrashList
import TrashHeader from "./TrashHeader"; // Import TrashHeader
import TrashSection from "./TrashSection"; // Import TrashSection
import CurrentTaskDisplay from "./CurrentTaskDisplay"; // Import CurrentTaskDisplay
import TimerDisplay from "./TimerDisplay"; // Import TimerDisplay
import TimerControls from "./TimerControls"; // Import TimerControls
import Timer from "./Timer"; // Import Timer

interface Task {
  id: number; // idをnumberに変更
  title: string; // nameをtitleに変更
}

interface Category {
  id: number; // idをnumberに変更
  name: string;
  tasks: Task[];
}

const CategorySection: React.FC<{ categories: Category[] }> = ({
  categories,
}) => (
  <>
    <h3 className="text-gray-200">CategorySection</h3>
    <CreateCategoryButton />
    <CategoryList categories={categories} />
  </>
);

const TaskPanel: React.FC<{ categories: Category[] }> = ({ categories }) => (
  <div className="w-2/3 p-4 border-r border-gray-700 overflow-y-auto">
    <h2 className="text-lg font-semibold mb-4 text-gray-100">TaskPanel</h2>
    <div className="border border-gray-700 p-2 space-y-4">
      <CategorySection categories={categories} />
    </div>
  </div>
);

const SidePanel = () => (
  <div className="w-1/3 p-4 overflow-y-auto">
    <h2 className="text-lg font-semibold mb-4 text-gray-100">SidePanel</h2>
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
