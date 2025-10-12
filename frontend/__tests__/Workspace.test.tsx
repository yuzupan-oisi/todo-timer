import {
  render,
  screen,
  waitFor,
  fireEvent,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Workspace from '@/components/Workspace'
import { useApi, type AppError } from '@/hooks/use-api'
import { mockCategories } from './__mocks__/data'
import type { Category, Task } from '@/lib/types'

jest.mock('@/hooks/use-api', () => ({
  useApi: jest.fn(),
}))

// モックされたuseApiの型を定義
const mockUseApi = require('@/hooks/use-api').useApi as jest.Mock

describe('Workspace', () => {
  beforeEach(() => {
    // 各テストの前にモックの実装をリセット
    mockUseApi.mockClear()
  })

  it('APIからデータを取得してカテゴリーとタスクを表示できる', async () => {
    // useApiが成功時の値を返すように設定
    mockUseApi.mockReturnValue({
      isLoading: false,
      error: null,
      get: jest.fn().mockResolvedValue(mockCategories),
      post: jest.fn(),
      patch: jest.fn(), // patchもモックしておく
      updateTaskStatus: jest.fn(), // updateTaskStatusもモックしておく
      setError: jest.fn(),
    })

    render(<Workspace />)

    // カテゴリー名が表示されるのを待つ
    await screen.findByText('仕事')
    expect(screen.getByText('学習')).toBeInTheDocument()

    // 未完了タスクが表示されていることを確認
    expect(screen.getByText('設計')).toBeInTheDocument()
  })

  it('APIから空のデータを取得した場合、何も表示しない', async () => {
    // useApiが空の配列を返すように設定
    mockUseApi.mockReturnValue({
      isLoading: false,
      error: null,
      get: jest.fn().mockResolvedValue([]),
      post: jest.fn(),
      updateTaskStatus: jest.fn(),
      setError: jest.fn(),
    })

    render(<Workspace />)

    // ローディングが消えるのを待つ
    await waitFor(() => {
      expect(screen.queryByText('ローディング中...')).not.toBeInTheDocument()
    })

    // カテゴリーが表示されていないことを確認
    expect(screen.queryByText('仕事')).not.toBeInTheDocument()
  })

  it('汎用的なAPIエラーが発生した場合、エラーメッセージを表示する', async () => {
    // useApiが汎用エラーを返すように設定
    const mockError: AppError = {
      message: 'サーバーがダウンしています',
    }
    mockUseApi.mockReturnValue({
      isLoading: false,
      error: mockError,
      get: jest.fn().mockResolvedValue([]), // データは空
      post: jest.fn(),
      updateTaskStatus: jest.fn(),
      setError: jest.fn(),
    })

    render(<Workspace />)

    // エラーメッセージが表示されるのを待つ
    await screen.findByText('サーバーがダウンしています')

    // 詳細エラーのリストは表示されない

    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('詳細なバリデーションエラーが発生した場合、エラーメッセージと詳細リストを表示する', async () => {
    // useApiが詳細エラーを返すように設定

    const mockError: AppError = {
      message: '入力内容に誤りがあります。',

      details: [
        { field: ['name'], message: '名前は1文字以上である必要があります' },

        { field: ['email'], message: '有効なメールアドレスを入力してください' },
      ],
    }

    mockUseApi.mockReturnValue({
      isLoading: false,

      error: mockError,

      get: jest.fn().mockResolvedValue([]),

      post: jest.fn(),

      updateTaskStatus: jest.fn(),

      setError: jest.fn(),
    })

    render(<Workspace />)

    // メインのエラーメッセージが表示される

    await screen.findByText('入力内容に誤りがあります。')

    // 詳細エラーがリストで表示される

    const list = screen.getByRole('list')

    expect(list).toBeInTheDocument()

    // 各詳細エラーの内容が表示されていることを確認

    expect(screen.getByText(/name:/)).toBeInTheDocument()

    expect(
      screen.getByText('名前は1文字以上である必要があります'),
    ).toBeInTheDocument()

    expect(screen.getByText(/email:/)).toBeInTheDocument()

    expect(
      screen.getByText('有効なメールアドレスを入力してください'),
    ).toBeInTheDocument()
  })

  it('タスクステータス変更後、UI全体が更新される', async () => {
    const updatedMockCategories = JSON.parse(JSON.stringify(mockCategories)) // ディープコピー
    const targetCategory = updatedMockCategories.find(
      (cat: Category) => cat.id === 1,
    )
    if (targetCategory) {
      const targetTaskIndex = targetCategory.tasks.findIndex(
        (task: Task) => task.id === 2,
      )
      if (targetTaskIndex !== -1) {
        targetCategory.tasks[targetTaskIndex].status = 'completed'
        targetCategory.tasks[targetTaskIndex].completed_at =
          '2023-01-01T00:00:00Z'
        targetCategory.completed_tasks.push(
          targetCategory.tasks[targetTaskIndex],
        )
        targetCategory.tasks.splice(targetTaskIndex, 1)
      }
    }

    const mockGet = jest
      .fn()
      .mockResolvedValueOnce(mockCategories) // 最初のget呼び出し
      .mockResolvedValue(updatedMockCategories) // 2回目以降のget呼び出し

    const mockPatch = jest.fn().mockResolvedValue({
      id: 2,
      category_id: 1,
      title: '設計',
      status: 'completed',
      position: 2,
      completed_at: '2023-01-01T00:00:00Z',
      created_at: '2023-01-01T00:00:00Z',
      updated_at: '2023-01-01T00:00:00Z',
      elapsed_time: 0,
    })

    mockUseApi.mockReturnValue({
      isLoading: false,
      error: null,
      get: mockGet,
      post: jest.fn(),
      patch: mockPatch, // patchメソッドをモック
      updateTaskStatus: jest.fn().mockImplementation((taskId, newStatus) => {
        // updateTaskStatusが呼ばれたら、mockPatchを呼び出すように実装
        let endpoint = ''
        switch (newStatus) {
          case 'completed':
            endpoint = `/api/tasks/${taskId}/complete`
            break
          case 'trash':
            endpoint = `/api/tasks/${taskId}/trash`
            break
          case 'todo':
            endpoint = `/api/tasks/${taskId}/restore`
            break
          default:
            return Promise.resolve(null)
        }
        return mockPatch(endpoint, {})
      }),
      setError: jest.fn(),
    })

    render(<Workspace />)

    // 初期表示の確認
    await screen.findByText('仕事')
    expect(screen.getByText('設計')).toBeInTheDocument()
    expect(screen.queryByText('完了済みタスク')).not.toBeInTheDocument()

    // TaskItemのmore_vertボタンをクリックしてメニューを開く
    const taskItem = screen
      .getByText('設計')
      .closest('.flex.items-center.justify-between')
    if (!taskItem) throw new Error('Task item not found')
    await userEvent.click(within(taskItem as HTMLElement).getByLabelText(
      'タスクオプション',
    ))

    // 「完了」メニュー項目がレンダリングされるのを待つ
    await waitFor(() =>
      expect(screen.getByTestId('complete-task-menu-item')).toBeInTheDocument(),
    )

    // 「完了」メニュー項目をクリック
    fireEvent.click(screen.getByTestId('complete-task-menu-item'))

    // patch APIが呼ばれたことを確認
    expect(mockPatch).toHaveBeenCalledWith('/api/tasks/2/complete', {})

    // UIが更新され、タスクがCompletedTaskListに移動したことを確認
    await screen.findByText('完了')

    // アコーディオンを開く
    await userEvent.click(screen.getByText('完了'))

    expect(screen.getByText('設計')).toBeInTheDocument()
  })
})
