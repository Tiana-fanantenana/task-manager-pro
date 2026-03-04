import { useState, useMemo } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import type { DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import { Plus, Search, SlidersHorizontal, X, LayoutGrid, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useTaskStore } from './store/taskStore';
import { BoardColumn } from './components/Board/BoardColumn';
import { TaskCard } from './components/Board/TaskCard';
import { PriorityBadge } from './components/ui/Badge';
import type { Task, Status, Priority } from './types';

const STATUSES: Status[] = ['todo', 'in-progress', 'done'];

// ─── TaskModal inline ────────────────────────────────────────────────────────
const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];
const ALL_TAGS = ['Design', 'Dev', 'Backend', 'Frontend', 'Docs', 'Tests', 'DevOps', 'Perf', 'Marketing', 'UI'];
const ASSIGNEES = ['Alex', 'Sam', 'Jordan', 'Morgan', 'Taylor'];

const Modal = ({ task, defaultStatus, onClose }: {
  task?: Task; defaultStatus?: Status; onClose: () => void;
}) => {
  const { addTask, updateTask } = useTaskStore();
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? defaultStatus ?? 'todo',
    priority: task?.priority ?? 'medium' as Priority,
    tags: task?.tags ?? [] as string[],
    assignee: task?.assignee ?? 'Alex',
    dueDate: task?.dueDate ?? '',
  });

  const toggleTag = (tag: string) =>
    setForm(f => ({ ...f, tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag] }));

  const handleSubmit = () => {
    if (!form.title.trim()) return;
    if (task) {
      updateTask(task.id, { ...form, subtasks: task.subtasks });
    } else {
      addTask({ ...form, subtasks: [] });
    }
    onClose();
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="slide-up" style={{
        background: 'var(--bg-elevated)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)', padding: 28, width: '100%', maxWidth: 520,
        boxShadow: 'var(--shadow-card)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700 }}>
            {task ? 'Modifier la tâche' : 'Nouvelle tâche'}
          </h2>
          <button onClick={onClose} style={{ background: 'transparent', color: 'var(--text-muted)', padding: 4, borderRadius: 6 }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <input
            placeholder="Titre de la tâche *"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            style={{
              background: 'var(--bg-surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)', padding: '10px 14px',
              color: 'var(--text-primary)', fontSize: 14, width: '100%',
            }}
          />

          <textarea
            placeholder="Description (optionnel)"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            rows={3}
            style={{
              background: 'var(--bg-surface)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)', padding: '10px 14px',
              color: 'var(--text-primary)', fontSize: 13,
              resize: 'vertical', width: '100%',
            }}
          />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Priorité</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {PRIORITIES.map(p => (
                  <button key={p} onClick={() => setForm(f => ({ ...f, priority: p }))}
                    style={{
                      padding: '6px 10px', borderRadius: 'var(--radius-sm)',
                      background: form.priority === p ? 'var(--border)' : 'transparent',
                      border: form.priority === p ? '1px solid var(--border-hover)' : '1px solid transparent',
                      display: 'flex', alignItems: 'center',
                    }}>
                    <PriorityBadge priority={p} />
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Statut</label>
                <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as Status }))}
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px', color: 'var(--text-primary)', fontSize: 13, width: '100%' }}>
                  <option value="todo">À faire</option>
                  <option value="in-progress">En cours</option>
                  <option value="done">Terminé</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Assigné à</label>
                <select value={form.assignee} onChange={e => setForm(f => ({ ...f, assignee: e.target.value }))}
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px', color: 'var(--text-primary)', fontSize: 13, width: '100%' }}>
                  {ASSIGNEES.map(a => <option key={a}>{a}</option>)}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Échéance</label>
                <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                  style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 10px', color: 'var(--text-primary)', fontSize: 13, width: '100%', colorScheme: 'dark' }} />
              </div>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Tags</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {ALL_TAGS.map(tag => (
                <button key={tag} onClick={() => toggleTag(tag)} style={{
                  padding: '4px 10px', borderRadius: 99, fontSize: 12,
                  background: form.tags.includes(tag) ? 'var(--accent)' : 'var(--bg-surface)',
                  color: form.tags.includes(tag) ? 'white' : 'var(--text-muted)',
                  border: `1px solid ${form.tags.includes(tag) ? 'var(--accent)' : 'var(--border)'}`,
                  transition: 'all 0.15s',
                }}>
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleSubmit} style={{
            marginTop: 8, padding: '12px', borderRadius: 'var(--radius-md)',
            background: 'var(--accent)', color: 'white',
            fontWeight: 700, fontSize: 14, fontFamily: 'var(--font-display)',
            transition: 'opacity 0.15s, transform 0.15s',
          }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '0.85'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
          >
            {task ? 'Enregistrer les modifications' : 'Créer la tâche'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── App ─────────────────────────────────────────────────────────────────────
export default function App() {
  const { tasks, filters, moveTask, reorderTasks, setFilters, clearFilters } = useTaskStore();
  const [modalState, setModalState] = useState<{ open: boolean; task?: Task; defaultStatus?: Status }>({ open: false });
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const filteredTasks = useMemo(() => {
    let result = [...tasks];
    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(t => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
    }
    if (filters.priorities.length) result = result.filter(t => filters.priorities.includes(t.priority));
    if (filters.tags.length) result = result.filter(t => t.tags.some(tag => filters.tags.includes(tag)));
    if (filters.assignees.length) result = result.filter(t => filters.assignees.includes(t.assignee));
    return result;
  }, [tasks, filters]);

  const tasksByStatus = useMemo(() => {
    const map = { todo: [] as Task[], 'in-progress': [] as Task[], done: [] as Task[] };
    filteredTasks.forEach(t => map[t.status]?.push(t));
    return map;
  }, [filteredTasks]);

  const stats = useMemo(() => ({
    total: tasks.length,
    done: tasks.filter(t => t.status === 'done').length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    urgent: tasks.filter(t => t.priority === 'urgent' && t.status !== 'done').length,
  }), [tasks]);

  const hasActiveFilters = filters.search || filters.priorities.length || filters.tags.length || filters.assignees.length;

  const handleDragStart = ({ active }: any) => {
    setActiveTask(tasks.find(t => t.id === active.id) || null);
  };

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return;
    const activeTask = tasks.find(t => t.id === active.id);
    if (!activeTask) return;
    const overId = over.id as string;
    if (STATUSES.includes(overId as Status) && activeTask.status !== overId) {
      moveTask(active.id as string, overId as Status);
    } else {
      const overTask = tasks.find(t => t.id === overId);
      if (overTask && overTask.status !== activeTask.status) {
        moveTask(active.id as string, overTask.status);
      }
    }
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveTask(null);
    if (!over || active.id === over.id) return;
    const overTask = tasks.find(t => t.id === over.id);
    if (overTask) reorderTasks(active.id as string, over.id as string);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid var(--border)',
        padding: '16px 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--bg-surface)', position: 'sticky', top: 0, zIndex: 50,
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-accent)' }}>
            <LayoutGrid size={16} color="white" />
          </div>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em' }}>Task Manager Pro</h1>
            <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{stats.total} tâches</p>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', gap: 20 }}>
          {[
            { icon: <CheckCircle2 size={14} />, label: 'Terminées', value: stats.done, color: 'var(--success)' },
            { icon: <Clock size={14} />, label: 'En cours', value: stats.inProgress, color: 'var(--warning)' },
            { icon: <AlertCircle size={14} />, label: 'Urgentes', value: stats.urgent, color: 'var(--danger)' },
          ].map(({ icon, label, value, color }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, color }}>
              {icon}
              <span style={{ fontSize: 13, fontWeight: 600 }}>{value}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>
            </div>
          ))}
        </div>

        <button onClick={() => setModalState({ open: true })} style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '8px 16px', borderRadius: 'var(--radius-md)',
          background: 'var(--accent)', color: 'white',
          fontWeight: 600, fontSize: 13, fontFamily: 'var(--font-display)',
          boxShadow: 'var(--shadow-accent)', transition: 'opacity 0.15s',
        }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.opacity = '0.85'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.opacity = '1'}
        >
          <Plus size={15} /> Nouvelle tâche
        </button>
      </header>

      {/* Filter Bar */}
      <div style={{ padding: '16px 28px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220, maxWidth: 380 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            placeholder="Rechercher..."
            value={filters.search}
            onChange={e => setFilters({ search: e.target.value })}
            style={{
              width: '100%', paddingLeft: 34, paddingRight: 12, paddingTop: 8, paddingBottom: 8,
              background: 'var(--bg-elevated)', border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: 13,
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <SlidersHorizontal size={14} style={{ color: 'var(--text-muted)' }} />
          {(['urgent', 'high', 'medium', 'low'] as Priority[]).map(p => (
            <button key={p} onClick={() => {
              const isActive = filters.priorities.includes(p);
              setFilters({ priorities: isActive ? filters.priorities.filter(x => x !== p) : [...filters.priorities, p] });
            }} style={{
              padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 600, transition: 'all 0.15s',
              background: filters.priorities.includes(p) ? 'var(--accent)' : 'var(--bg-elevated)',
              color: filters.priorities.includes(p) ? 'white' : 'var(--text-muted)',
              border: `1px solid ${filters.priorities.includes(p) ? 'var(--accent)' : 'var(--border)'}`,
            }}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        {hasActiveFilters && (
          <button onClick={clearFilters} style={{
            display: 'flex', alignItems: 'center', gap: 4, padding: '6px 12px',
            borderRadius: 'var(--radius-md)', background: 'var(--danger-bg)',
            color: 'var(--danger)', fontSize: 12, border: '1px solid var(--danger)30',
            fontWeight: 500, transition: 'all 0.15s',
          }}>
            <X size={12} /> Effacer les filtres
          </button>
        )}
      </div>

      {/* Board */}
      <main style={{ padding: '24px 28px', flex: 1 }}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', overflowX: 'auto', paddingBottom: 20 }}>
            {STATUSES.map(status => (
              <BoardColumn
                key={status}
                status={status}
                tasks={tasksByStatus[status]}
                onAddTask={(s) => setModalState({ open: true, defaultStatus: s })}
                onEditTask={(task) => setModalState({ open: true, task })}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask && <TaskCard task={activeTask} onEdit={() => {}} />}
          </DragOverlay>
        </DndContext>
      </main>

      {modalState.open && (
        <Modal
          task={modalState.task}
          defaultStatus={modalState.defaultStatus}
          onClose={() => setModalState({ open: false })}
        />
      )}
    </div>
  );
}