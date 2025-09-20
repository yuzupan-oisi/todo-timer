import Workspace from "../components/Workspace";
import { ThemeToggleButton } from "@/components/ThemeToggleButton";

// プレースホルダーコンポーネント
// 各コンポーネントは今後 `components/` ディレクトリに個別のファイルとして実装される想定

const Header = () => (
  <header className="bg-header-background p-4 border-b border-border flex items-center justify-between">
    <h1 className="text-xl font-bold">Header (Todo Timer)</h1>
    <ThemeToggleButton />
  </header>
);

interface Task {
  id: number;
  title: string;
  category_id: number; // Add category_id for mapping
}

interface Category {
  id: number;
  name: string;
  tasks: Task[]; // Tasks will be nested after fetching
}

async function getCategoriesAndTasks(): Promise<Category[]> {
  try {
    const categoriesResponse = await fetch("http://backend:8000/api/categories", { cache: 'no-store' });
    const tasksResponse = await fetch("http://backend:8000/api/tasks", { cache: 'no-store' });

    if (!categoriesResponse.ok) {
      throw new Error(`Failed to fetch categories: ${categoriesResponse.statusText}`);
    }
    if (!tasksResponse.ok) {
      throw new Error(`Failed to fetch tasks: ${tasksResponse.statusText}`);
    }

    const categoriesData: Category[] = await categoriesResponse.json();
    const tasksData: Task[] = await tasksResponse.json();

    // Map tasks to their respective categories
    const categoriesWithTasks: Category[] = categoriesData.map(category => ({
      ...category,
      tasks: tasksData.filter(task => task.category_id === category.id)
    }));

    return categoriesWithTasks;
  } catch (error) {
    console.error("Error fetching data:", error);
    // Return empty array or handle error gracefully
    return [];
  }
}

export const dynamic = 'force-dynamic';

export default async function MainPage() {
  const categories = await getCategoriesAndTasks();

  return (
    <div className="h-screen flex flex-col bg-theme-background">
      <Header />
      <Workspace categories={categories} />
    </div>
  );
}