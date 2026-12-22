import { useState } from 'react';
import { Sheet } from '../components/Sheet';
import { nid, addMonths, brl, type Goal } from '../data';
import { useApp } from '../store';

export function NewGoal({ onClose, onSave }: { onClose: () => void; onSave: (g: Goal) => void }) {
  const { now } = useApp();
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [months, setMonths] = useState(12);
  const [emoji, setEmoji] = useState('🎯');
  const t = parseFloat(target.replace(/\./g, '').replace(',', '.')) || 0;
  const valid = name.trim().length > 1 && t > 0;
  return (
    <Sheet
      title="Nova meta"
      onClose={onClose}
      footer={
        <button
          className="btn primary full"
          disabled={!valid}
          onClick={() =>
            onSave({
              id: nid('g'),
              profile: 'pessoal',
              name: name.trim(),
              emoji,
              target: t,
              saved: 0,
              deadline: addMonths(now, months),
              color: '#0E7C66',
            })
          }
        >
          Criar meta
        </button>
      }
    >
      <div className="emojis">
        {['🎯', '✈️', '🏠', '🚗', '💍', '🎓', '🛟', '💻'].map(e => (
          <button key={e} className={emoji === e ? 'on' : ''} onClick={() => setEmoji(e)}>
            {e}
          </button>
        ))}
      </div>
      <label className="field">
        <span>Nome da meta</span>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Ex.: Viagem de férias"
        />
      </label>
      <label className="field">
        <span>Quanto quer juntar?</span>
        <input
          inputMode="decimal"
          value={target}
          onChange={e => setTarget(e.target.value.replace(/[^\d.,]/g, ''))}
          placeholder="R$ 0,00"
        />
      </label>
      <label className="field">
        <span>
          Em quantos meses? <b>{months}</b>
        </span>
        <input
          type="range"
          className="range"
          min={1}
          max={60}
          value={months}
          onChange={e => setMonths(Number(e.target.value))}
        />
      </label>
      {t > 0 && (
        <div className="calc">
          Você precisa guardar <b>{brl(t / months)}</b> por mês.
        </div>
      )}
    </Sheet>
  );
}
