import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskForm from "../components/TaskForm";
import { API_ROUTES } from "../lib/constants";

// Mock the global fetch function
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({ id: 1, title: "New Task", description: null }),
  }),
) as jest.Mock;

describe("TaskForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("登録ボタンは、タスク名が空の時に非活性であるべき", () => {
    // Arrange
    render(<TaskForm />);

    // Act
    const submitButton = screen.getByRole("button", { name: /登録/i });

    // Assert
    expect(submitButton).toBeDisabled();
  });

  test("有効なタスク名を入力してフォームを送信すると、APIが呼ばれ、入力欄がクリアされ、成功メッセージが表示されるべき", async () => {
    // Arrange
    const user = userEvent.setup();
    render(<TaskForm />);
    const input = screen.getByLabelText(/タスク名/i);
    const submitButton = screen.getByRole("button", { name: /登録/i });

    // Act: Enable button by typing a title
    await user.type(input, "新しいタスク");
    expect(submitButton).toBeEnabled(); // Check if button is enabled before clicking

    await user.click(submitButton);

    // Assert: API call
    expect(fetch).toHaveBeenCalledWith(API_ROUTES.TASKS, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title: "新しいタスク" }),
    });

    // Assert: Input is cleared
    expect(input).toHaveValue("");

    // Assert: Success message is shown
    expect(await screen.findByText("タスクを登録しました")).toBeInTheDocument();
  });
});
