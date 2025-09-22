
export interface TimeLog {
  id: number;
  start_time: string;
  end_time: string | null;
  task_id: number;
}

export interface Task {
  id: number;
  title: string;
  position: number;
  category_id: number;
  status: 'todo' | 'doing' | 'done';
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  time_logs: TimeLog[];
}

export interface Category {
  id: number;
  name: string;
  position: number;
  created_at: string;
  updated_at: string;
  tasks: Task[];
}
