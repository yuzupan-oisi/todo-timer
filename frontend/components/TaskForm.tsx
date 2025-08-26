"use client";
import { useTaskForm } from "@/hooks/useTaskForm";

export default function TaskForm() {
  const { title, setTitle, message, isSubmitting, handleSubmit } =
    useTaskForm();

  return (
    <form onSubmit={handleSubmit}>
      {message && <p>{message}</p>}
      <label htmlFor="task-title">タスク名</label>
      <input
        id="task-title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <button type="submit" disabled={!title || isSubmitting}>
        登録
      </button>
    </form>
  );
}
