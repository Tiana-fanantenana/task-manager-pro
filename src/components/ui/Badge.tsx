import type { Priority } from '../../types';

const priorityConfig = {
  low:    { label: 'Low',    color: '#22D3A5', bg: 'rgba(34,211,165,0.1)' },
  medium: { label: 'Medium', color: '#F59E0B', bg: 'rgba(245,158,11,0.1)' },
  high:   { label: 'High',   color: '#F97316', bg: 'rgba(249,115,22,0.1)' },
  urgent: { label: 'Urgent', color: '#F43F5E', bg: 'rgba(244,63,94,0.1)' },
};

export const PriorityBadge = ({ priority }: { priority: Priority }) => {
  const cfg = priorityConfig[priority];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      padding: '2px 8px', borderRadius: '99px', fontSize: '11px',
      fontWeight: 600, letterSpacing: '0.03em',
      color: cfg.color, backgroundColor: cfg.bg, border: `1px solid ${cfg.color}30`,
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: cfg.color }} />
      {cfg.label}
    </span>
  );
};

const TAG_COLORS = [
  { color: '#6C63FF', bg: 'rgba(108,99,255,0.12)' },
  { color: '#22D3A5', bg: 'rgba(34,211,165,0.12)' },
  { color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  { color: '#EC4899', bg: 'rgba(236,72,153,0.12)' },
  { color: '#3B82F6', bg: 'rgba(59,130,246,0.12)' },
];

const hashTag = (tag: string) => {
  let h = 0;
  for (let i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) % TAG_COLORS.length;
  return TAG_COLORS[h];
};

export const TagBadge = ({ tag }: { tag: string }) => {
  const cfg = hashTag(tag);
  return (
    <span style={{
      display: 'inline-block', padding: '2px 8px', borderRadius: '99px',
      fontSize: '11px', fontWeight: 500,
      color: cfg.color, backgroundColor: cfg.bg,
    }}>
      {tag}
    </span>
  );
};