"use client";
// frontend/components/Workspace.tsx

import React from "react";
import CategoryList from "./CategoryList";

// Placeholder components for now, will be moved to their own files later
const CreateCategoryButton = () => (
  <div className="border border-gray-700 p-2 ml-4">
    <p>CreateCategoryButton</p>
  </div>
);

const CompletedTaskItem = () => (
  <div className="border border-gray-700 p-2 ml-20 mt-2">CompletedTaskItem</div>
);

const CompletedTaskList = () => (
  <div className="border border-gray-700 p-2 ml-16 mt-2">
    <p>CompletedTaskList</p>
    <CompletedTaskItem />
  </div>
);

const CompletedTaskHeader = () => (
  <div className="border border-gray-700 p-2 ml-16 mt-2">
    CompletedTaskHeader
  </div>
);

const CompletedTaskSection = () => (
  <div className="border border-gray-700 p-2 ml-12 mt-2">
    <p>CompletedTaskSection</p>
    <CompletedTaskHeader />
    <CompletedTaskList />
  </div>
);

const TrashItem = () => (
  <div className="border border-gray-700 p-2 ml-20 mt-2">TrashItem</div>
);

const TrashList = () => (
  <div className="border border-gray-700 p-2 ml-16 mt-2">
    <p>TrashList</p>
    <TrashItem />
  </div>
);

const TrashHeader = () => (
  <div className="border border-gray-700 p-2 ml-16 mt-2">TrashHeader</div>
);

const TrashSection = () => (
  <div className="border border-gray-700 p-2 ml-12 mt-2">
    <p>TrashSection</p>
    <TrashHeader />
    <TrashList />
  </div>
);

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

const CurrentTaskDisplay = () => (
  <div className="border border-gray-700 p-2">
    <h3 className="text-gray-200">CurrentTaskDisplay</h3>
  </div>
);

const TimerDisplay = () => (
  <div className="border border-gray-700 p-2 ml-4 mt-2">TimerDisplay</div>
);

const TimerControls = () => (
  <div className="border border-gray-700 p-2 ml-4 mt-2">TimerControls</div>
);

const Timer = () => (
  <div className="border border-gray-700 p-2">
    <h3 className="text-gray-200">Timer</h3>
    <TimerDisplay />
    <TimerControls />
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
