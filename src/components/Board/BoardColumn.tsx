import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { AnimatePresence } from 'framer-motion';
import { Plus } from 'lucide-react';
import type { Task, Status } from '../../types';
import { TaskCard } from './TaskCard';

const COLUMN_CONFIG = {
  'todo':        { title: 'À faire',      accent: '#6C63FF', dot: '#6C63FF' },
  'in-progress': { title: 'En cours',     accent: '#F59E0B', dot: '#F59E0B' },
  'done':        { title: 'Terminé',      accent: '#22D3A5', dot: '#22D3A5' },
};

interface Props {
  status: Status;
  tasks: Task[];
  onAddTask: (status: Status) => void;
  onEditTask: (task: Task) => void;
}

export const BoardColumn = ({ status, tasks, onAddTask, onEditTask }: Props) => {
  const cfg = COLUMN_CONFIG[status];
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      background: 'var(--bg-surface)',
      border: `1px solid ${isOver ? cfg.accent + '60' : 'var(--border)'}`,
      borderRadius: 'var(--radius-xl)',
      padding: '16px',
      minWidth: 300, maxWidth: 340, flex: 1,
      boxShadow: isOver ? `0 0 0 2px ${cfg.accent}30` : 'none',
      transition: 'border-color 0.2s, box-shadow 0.2s',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: cfg.dot, display: 'block', boxShadow: `0 0 8px ${cfg.dot}80` }} />
          <h2 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', letterSpacing: '0.08em', textTransform: 'uppercase', fontFamily: 'var(--font-display)' }}>
            {cfg.title}
          </h2>
          <span style={{
            minWidth: 20, height: 20, borderRadius: 99, padding: '0 6px',
            background: cfg.accent + '18', color: cfg.accent,
            fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {tasks.length}
          </span>
        </div>
        <button onClick={() => onAddTask(status)} style={{
          display: 'flex', alignItems: 'center', gap: 4,
          padding: '5px 10px', borderRadius: 'var(--radius-sm)',
          background: 'transparent', color: 'var(--text-muted)',
          fontSize: 12, transition: 'all 0.15s',
        }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'var(--border)'; (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)'; }}
        >
          <Plus size={14} /> Ajouter
        </button>
      </div>

      {/* Drop zone */}
      <div ref={setNodeRef} style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 80, flex: 1 }}>
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          <AnimatePresence>
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} onEdit={onEditTask} />
            ))}
          </AnimatePresence>
        </SortableContext>

        {tasks.length === 0 && (
          <div style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `1.5px dashed ${isOver ? cfg.accent + '60' : 'var(--border)'}`,
            borderRadius: 'var(--radius-md)', minHeight: 80,
            color: 'var(--text-muted)', fontSize: 12,
            transition: 'border-color 0.2s',
          }}>
            {isOver ? '↓ Déposer ici' : 'Aucune tâche'}
          </div>
        )}
      </div>
    </div>
  );
};