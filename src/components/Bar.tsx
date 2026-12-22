export function Bar({ v, color, over }: { v: number; color?: string; over?: boolean }) {
  return (
    <span className={`bar ${over ? 'over' : ''}`}>
      <i
        style={{
          width: `${Math.min(100, Math.max(0, v * 100))}%`,
          background: over ? undefined : color,
        }}
      />
    </span>
  );
}
