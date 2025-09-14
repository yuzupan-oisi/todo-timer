import Workspace from "../components/Workspace";

// プレースホルダーコンポーネント
// 各コンポーネントは今後 `components/` ディレクトリに個別のファイルとして実装される想定

const Header = () => (
  <header className="bg-gray-800 p-4 border-b border-gray-700">
    <h1 className="text-xl font-bold text-white">Header (Todo Timer)</h1>
  </header>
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

// ダミーデータ
const dummyCategories: Category[] = [
  {
    id: 1,
    name: "仕事", // 日本語のカテゴリー名に変更
    tasks: [
      { id: 101, title: "資料作成" }, // 日本語のタスク名に変更
      { id: 102, title: "会議" },
    ],
  },
  {
    id: 2,
    name: "プライベート", // 日本語のカテゴリー名に変更
    tasks: [
      { id: 201, title: "買い物" }, // 日本語のタスク名に変更
    ],
  },
];

export default function MainPage() {
  // 実際にはここでAPIからデータをフェッチする
  const categories = dummyCategories;

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-gray-300">
      <Header />
      <Workspace categories={categories} />
    </div>
  );
}
