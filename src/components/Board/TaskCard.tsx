import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { Calendar, MoreHorizontal, Trash2, Edit3, Copy } from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';
import type { Task } from '../../types';
import { PriorityBadge, TagBadge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { useTaskStore } from '../../store/taskStore';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
}

export const TaskCard = ({ task, onEdit }: Props) => {
  const { deleteTask, addTask } = useTaskStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 999 : 'auto',
  };

  const completedSubs = task.subtasks.filter((s) => s.completed).length;
  const totalSubs = task.subtasks.length;
  const progress = totalSubs > 0 ? (completedSubs / totalSubs) * 100 : 0;

  const isOverdue = task.dueDate && task.status !== 'done' && isPast(parseISO(task.dueDate));

  const handleDuplicate = () => {
    addTask({ ...task, title: task.title + ' (copy)', status: 'todo' });
    setMenuOpen(false);
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
    >
      <div style={{
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '14px',
        cursor: 'grab',
        position: 'relative',
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-hover)';
          (e.currentTarget as HTMLElement).style.boxShadow = 'var(--shadow-hover)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)';
          (e.currentTarget as HTMLElement).style.boxShadow = 'none';
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <PriorityBadge priority={task.priority} />
          <div style={{ position: 'relative' }}>
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
              onPointerDown={(e) => e.stopPropagation()}
              style={{
                background: 'transparent', color: 'var(--text-muted)',
                padding: '2px 4px', borderRadius: 'var(--radius-sm)',
                display: 'flex', alignItems: 'center',
                transition: 'color 0.15s, background 0.15s',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
                (e.currentTarget as HTMLElement).style.background = 'var(--border)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)';
                (e.currentTarget as HTMLElement).style.background = 'transparent';
              }}
            >
              <MoreHorizontal size={15} />
            </button>
            {menuOpen && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute', right: 0, top: '100%', marginTop: 4,
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)', padding: 6,
                  minWidth: 130, zIndex: 100, boxShadow: 'var(--shadow-card)',
                }}
              >
                {[
                  { icon: <Edit3 size={13} />, label: 'Modifier', action: () => { onEdit(task); setMenuOpen(false); } },
                  { icon: <Copy size={13} />, label: 'Dupliquer', action: handleDuplicate },
                  { icon: <Trash2 size={13} />, label: 'Supprimer', action: () => deleteTask(task.id), danger: true },
                ].map(({ icon, label, action, danger }) => (
                  <button key={label} onClick={action} style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    width: '100%', padding: '7px 10px', borderRadius: 'var(--radius-sm)',
                    background: 'transparent', fontSize: 13,
                    color: danger ? 'var(--danger)' : 'var(--text-secondary)',
                    transition: 'background 0.15s, color 0.15s',
                  }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--border)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
                  >
                    {icon} {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 style={{
          fontSize: 14, fontWeight: 600, color: 'var(--text-primary)',
          marginBottom: task.description ? 6 : 10, lineHeight: 1.4,
          fontFamily: 'var(--font-display)',
        }}>
          {task.title}
        </h3>

        {/* Description */}
        {task.description && (
          <p style={{
            fontSize: 12, color: 'var(--text-muted)', marginBottom: 10,
            lineHeight: 1.5, display: '-webkit-box',
            WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {task.description}
          </p>
        )}

        {/* Tags */}
        {task.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
            {task.tags.map((tag) => <TagBadge key={tag} tag={tag} />)}
          </div>
        )}

        {/* Subtasks progress */}
        {totalSubs > 0 && (
          <div style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Sous-tâches</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{completedSubs}/{totalSubs}</span>
            </div>
            <div style={{ height: 3, borderRadius: 99, background: 'var(--border)', overflow: 'hidden' }}>
              <div style={{
                height: '100%', borderRadius: 99,
                width: `${progress}%`,
                background: progress === 100 ? 'var(--success)' : 'var(--accent)',
                transition: 'width 0.4s ease',
              }} />
            </div>
          </div>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {task.dueDate ? (
            <span style={{
              display: 'flex', alignItems: 'center', gap: 4, fontSize: 11,
              color: isOverdue ? 'var(--danger)' : 'var(--text-muted)',
            }}>
              <Calendar size={11} />
              {format(parseISO(task.dueDate), 'dd MMM')}
            </span>
          ) : <span />}
          <Avatar name={task.assignee} size={24} />
        </div>

        {/* Click overlay to close menu */}
        {menuOpen && (
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 99 }}
            onPointerDown={() => setMenuOpen(false)}
          />
        )}
      </div>
    </motion.div>
  );
};