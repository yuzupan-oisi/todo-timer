import Workspace from '../components/Workspace'
import { ThemeToggleButton } from '@/components/ThemeToggleButton'

const Header = () => (
  <header className="bg-header-background border-border flex items-center justify-between border-b p-4">
    <h1 className="text-xl font-bold">TODOタイマー</h1>
    <ThemeToggleButton />
  </header>
)

export default function MainPage() {
  return (
    <div className="bg-theme-background flex h-screen flex-col">
      <Header />
      <Workspace />
    </div>
  )
}
