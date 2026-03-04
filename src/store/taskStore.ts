import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, Status, FilterState } from '../types';

const DEMO_TASKS: Task[] = [
  {
    id: '1', title: 'Design system — composants de base',
    description: 'Définir les tokens de couleur, typographie et espacements pour le design system.',
    status: 'todo', priority: 'high',
    tags: ['Design', 'UI'], assignee: 'Alex',
    dueDate: '2025-03-10',
    subtasks: [
      { id: 's1', title: 'Palette couleurs', completed: true },
      { id: 's2', title: 'Typographie', completed: false },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: '2', title: 'Intégration API REST',
    description: 'Connecter le frontend à l\'API backend avec Axios et gestion des erreurs.',
    status: 'in-progress', priority: 'urgent',
    tags: ['Dev', 'Backend'], assignee: 'Sam',
    dueDate: '2025-02-28',
    subtasks: [
      { id: 's3', title: 'Setup Axios', completed: true },
      { id: 's4', title: 'Interceptors', completed: true },
      { id: 's5', title: 'Error handling', completed: false },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: '3', title: 'Rédiger la documentation',
    description: 'README complet avec screenshots, installation et guide de contribution.',
    status: 'in-progress', priority: 'medium',
    tags: ['Docs'], assignee: 'Jordan',
    dueDate: '2025-03-15',
    subtasks: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: '4', title: 'Tests unitaires — hooks',
    description: 'Couvrir useTasks et useFilters avec Vitest.',
    status: 'todo', priority: 'medium',
    tags: ['Dev', 'Tests'], assignee: 'Alex',
    dueDate: '2025-03-20',
    subtasks: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: '5', title: 'Déploiement Vercel',
    description: 'Configurer le pipeline CI/CD et les variables d\'environnement.',
    status: 'done', priority: 'high',
    tags: ['DevOps'], assignee: 'Sam',
    dueDate: '2025-02-20',
    subtasks: [
      { id: 's6', title: 'vercel.json', completed: true },
      { id: 's7', title: 'Env vars', completed: true },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: '6', title: 'Optimisation performances',
    description: 'Lazy loading, memo et analyse du bundle avec vite-bundle-visualizer.',
    status: 'todo', priority: 'low',
    tags: ['Dev', 'Perf'], assignee: 'Jordan',
    dueDate: '2025-04-01',
    subtasks: [],
    createdAt: new Date().toISOString(),
  },
];

interface TaskStore {
  tasks: Task[];
  filters: FilterState;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, status: Status) => void;
  reorderTasks: (activeId: string, overId: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;
}

const defaultFilters: FilterState = {
  search: '', priorities: [], tags: [],
  assignees: [], sortBy: 'createdAt', sortOrder: 'desc',
};

export const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: DEMO_TASKS,
      filters: defaultFilters,

      addTask: (task) => set((s) => ({
        tasks: [...s.tasks, {
          ...task, id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        }],
      })),

      updateTask: (id, updates) => set((s) => ({
        tasks: s.tasks.map((t) => t.id === id ? { ...t, ...updates } : t),
      })),

      deleteTask: (id) => set((s) => ({
        tasks: s.tasks.filter((t) => t.id !== id),
      })),

      moveTask: (id, status) => set((s) => ({
        tasks: s.tasks.map((t) => t.id === id ? { ...t, status } : t),
      })),

      reorderTasks: (activeId, overId) => set((s) => {
        const tasks = [...s.tasks];
        const activeIndex = tasks.findIndex((t) => t.id === activeId);
        const overIndex = tasks.findIndex((t) => t.id === overId);
        if (activeIndex === -1 || overIndex === -1) return s;
        const [removed] = tasks.splice(activeIndex, 1);
        tasks.splice(overIndex, 0, removed);
        return { tasks };
      }),

      toggleSubtask: (taskId, subtaskId) => set((s) => ({
        tasks: s.tasks.map((t) =>
          t.id === taskId ? {
            ...t,
            subtasks: t.subtasks.map((st) =>
              st.id === subtaskId ? { ...st, completed: !st.completed } : st
            ),
          } : t
        ),
      })),

      setFilters: (filters) => set((s) => ({
        filters: { ...s.filters, ...filters },
      })),

      clearFilters: () => set({ filters: defaultFilters }),
    }),
    { name: 'task-manager-pro-v1' }
  )
);