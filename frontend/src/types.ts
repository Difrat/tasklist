export type TaskPriority = "low" | "medium" | "high";
export type SortBy = "id" | "priority";



export interface User {
  id: number;
  email: string;
}

export interface TokenOut {
  access_token: string;
  token_type: string;
}

export interface Tag {
  id: number;
  name: string;
}

export interface Task {
  id: number;
  title: string;
  done: boolean;
  priority: TaskPriority;
  tags: Tag[];
}

export interface TaskStats {
  total: number;
  completed: number;
  active: number;
}