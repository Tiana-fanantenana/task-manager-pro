export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type Status = 'todo' | 'in-progress' | 'done';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  tags: string[];
  assignee: string;
  dueDate: string | null;
  subtasks: SubTask[];
  createdAt: string;
}

export interface Column {
  id: Status;
  title: string;
  color: string;
}

export interface FilterState {
  search: string;
  priorities: Priority[];
  tags: string[];
  assignees: string[];
  sortBy: 'createdAt' | 'dueDate' | 'priority' | 'title';
  sortOrder: 'asc' | 'desc';
}