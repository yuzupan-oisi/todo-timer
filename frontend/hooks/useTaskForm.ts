import { useState, FormEvent } from "react";
import { API_ROUTES } from "@/lib/constants";

export function useTaskForm() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage("");
    try {
      const res = await fetch(API_ROUTES.TASKS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (res.ok) {
        setTitle("");
        setMessage("タスクを登録しました");
      } else {
        setMessage("エラーが発生しました");
      }
    } catch {
      setMessage("エラーが発生しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return { title, setTitle, message, isSubmitting, handleSubmit };
}
