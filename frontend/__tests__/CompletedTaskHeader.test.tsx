import { render, screen } from '@testing-library/react'
import CompletedTaskHeader from '@/components/CompletedTaskHeader'

const completedTasksCount = 2;
const totalElapsedTime = ((1 * 60) + 30) * 60; // 1時間30分

describe('CompletedTaskHeader', () => {
  it('完了タスク数に応じたアイコンと合計時間を表示する', () => {

    render(
      <CompletedTaskHeader
        isOpen={true} // isOpenはテストに関係ないのでtrueで固定
        completedTasksCount={completedTasksCount}
        totalElapsedTime={totalElapsedTime}
      />,
    );

    const icons = screen.getAllByTestId('done-icon');
    expect(icons.length).toBe(completedTasksCount);
    expect(screen.getByText('01:30')).toBeInTheDocument()
  })
})
