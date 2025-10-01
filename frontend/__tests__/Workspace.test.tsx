import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event' // インポート
import Workspace from '@/components/Workspace'
import { Category } from '@/lib/types'

import { mockCategories } from '../__mocks__/data'

global.fetch = jest.fn()

describe('Workspace', () => {
  beforeEach(() => {
    ;(fetch as jest.Mock).mockClear()
  })

  it('APIからデータを取得してカテゴリーとタスクを表示し、完了済みタスクを展開できる', async () => {
    const user = userEvent.setup() // userEventのセットアップ
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockCategories,
    })

    render(<Workspace />)

    // カテゴリー名が表示されるのを待つ
    await screen.findByText('仕事')
    expect(screen.getByText('学習')).toBeInTheDocument()

    // 未完了タスクが表示されていることを確認
    expect(screen.getByText('設計')).toBeInTheDocument()

    // 「完了」ヘッダーをクリックしてアコーディオンを開く
    const completedHeader = screen.getByText('完了')
    await user.click(completedHeader)

    // 完了済みタスク「要件定義」が表示されるのを待つ
    await screen.findByText('要件定義')
  })

  it('APIから空のデータを取得した場合、何も表示しない', async () => {
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    })

    render(<Workspace />)

    await waitFor(() => {
      expect(screen.queryByText('仕事')).not.toBeInTheDocument()
    })
  })

  it('APIの取得に失敗した場合、エラーメッセージを表示する', async () => {
    ;(fetch as jest.Mock).mockRejectedValueOnce(new Error('API error'))

    render(<Workspace />)

    await waitFor(() => {
      expect(screen.getByText('エラー: API error')).toBeInTheDocument()
    })
  })
})
