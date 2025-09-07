// プレースホルダーコンポーネント
// 各コンポーネントは今後 `components/` ディレクトリに個別のファイルとして実装される想定

const Header = () => (
  <header className="bg-gray-800 p-4 border-b border-gray-700">
    <h1 className="text-xl font-bold text-white">Header (Todo Timer)</h1>
  </header>
);

const CreateCategoryButton = () => (
  <div className="border border-gray-700 p-2 ml-4">
    <p>CreateCategoryButton</p>
  </div>
);

const TaskItem = () => <div className="border border-gray-700 p-2 ml-16 mt-2">TaskItem</div>;

const TaskList = () => (
  <div className="border border-gray-700 p-2 ml-12 mt-2">
    <p>TaskList</p>
    <TaskItem />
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
  <div className="border border-gray-700 p-2 ml-16 mt-2">CompletedTaskHeader</div>
);

const CompletedTaskSection = () => (
  <div className="border border-gray-700 p-2 ml-12 mt-2">
    <p>CompletedTaskSection</p>
    <CompletedTaskHeader />
    <CompletedTaskList />
  </div>
);

const TrashItem = () => <div className="border border-gray-700 p-2 ml-20 mt-2">TrashItem</div>;

const TrashList = () => (
  <div className="border border-gray-700 p-2 ml-16 mt-2">
    <p>TrashList</p>
    <TrashItem />
  </div>
);

const TrashHeader = () => <div className="border border-gray-700 p-2 ml-16 mt-2">TrashHeader</div>;

const TrashSection = () => (
  <div className="border border-gray-700 p-2 ml-12 mt-2">
    <p>TrashSection</p>
    <TrashHeader />
    <TrashList />
  </div>
);

const CategoryItem = () => (
  <div className="border border-gray-700 p-2 ml-8 mt-2">
    <p>CategoryItem</p>
    <TaskList />
    <CompletedTaskSection />
    <TrashSection />
  </div>
);

const CategoryList = () => (
  <div className="border border-gray-700 p-2 ml-4">
    <p>CategoryList</p>
    <CategoryItem />
  </div>
);

const CategorySection = () => (
  <>
    <h3 className="text-gray-200">CategorySection</h3>
    <CreateCategoryButton />
    <CategoryList />
  </>
);

const TaskPanel = () => (
  <div className="w-2/3 p-4 border-r border-gray-700 overflow-y-auto">
    <h2 className="text-lg font-semibold mb-4 text-gray-100">TaskPanel</h2>
    <div className="border border-gray-700 p-2 space-y-4">
      <CategorySection />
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

const Workspace = () => (
  <main className="flex flex-1 overflow-hidden">
    <TaskPanel />
    <SidePanel />
  </main>
);

export default function MainPage() {
  return (
    <div className="h-screen flex flex-col bg-gray-900 text-gray-300">
      <Header />
      <Workspace />
    </div>
  );
}
