const COLORS = ['#6C63FF','#22D3A5','#F59E0B','#F43F5E','#3B82F6','#EC4899'];
const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % COLORS.length;
  return COLORS[h];
};

export const Avatar = ({ name, size = 28 }: { name: string; size?: number }) => (
  <div title={name} style={{
    width: size, height: size, borderRadius: '50%',
    backgroundColor: hash(name) + '25',
    border: `1.5px solid ${hash(name)}60`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: size * 0.38, fontWeight: 700, color: hash(name),
    fontFamily: 'var(--font-display)', flexShrink: 0,
  }}>
    {name.charAt(0).toUpperCase()}
  </div>
);