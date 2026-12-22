import { useState } from 'react';
import { Plus, ChevronRight } from 'lucide-react';
import { Money } from '../components/Money';
import { Ring } from '../components/Ring';
import { brl, type Goal } from '../data';
import { monthsBetween } from '../lib/dates';
import { useApp } from '../store';
import { GoalSheet } from './GoalSheet';
import { NewGoal } from './NewGoal';

export function Goals() {
  const { s, d, toast, now } = useApp();
  const goals = s.goals.filter(g => g.profile === s.profile);
  const [open, setOpen] = useState<Goal | null>(null);
  const [creating, setCreating] = useState(false);
  const total = goals.reduce((v, g) => v + g.saved, 0),
    target = goals.reduce((v, g) => v + g.target, 0);
  return (
    <div className="screen">
      <header className="top">
        <h1 className="left">Metas</h1>
        <button className="ibtn" onClick={() => setCreating(true)} aria-label="Nova meta">
          <Plus size={18} />
        </button>
      </header>
      <section className="goals-hero card">
        <div>
          <small>Guardado em metas</small>
          <Money v={total} cls="gh-v" />
          <small>de {brl(target)}</small>
        </div>
        <Ring v={target ? total / target : 0} size={78} stroke={8}>
          <b>{Math.round((total / (target || 1)) * 100)}%</b>
        </Ring>
      </section>
      <div className="list goals">
        {goals.map(g => {
          const m = monthsBetween(now, g.deadline);
          const need = Math.max(0, (g.target - g.saved) / m);
          const done = g.saved >= g.target;
          return (
            <button key={g.id} className="goal card" onClick={() => setOpen(g)}>
              <Ring v={g.saved / g.target} size={58} stroke={6} color={g.color}>
                <span className="emo">{g.emoji}</span>
              </Ring>
              <div className="goal-m">
                <b>{g.name}</b>
                <span>
                  <Money v={g.saved} /> de {brl(g.target)}
                </span>
                <small className={done ? 'pos' : 'muted'}>
                  {done
                    ? 'Meta atingida 🎉'
                    : `${brl(need)}/mês por ${m} ${m === 1 ? 'mês' : 'meses'}`}
                </small>
              </div>
              <ChevronRight size={18} className="muted" />
            </button>
          );
        })}
      </div>
      {open && (
        <GoalSheet
          g={s.goals.find(x => x.id === open.id)!}
          onClose={() => setOpen(null)}
          onAdd={v => {
            d({ type: 'contribute', id: open.id, v });
            toast({ text: `${brl(v)} guardados em ${open.name}`, tone: 'ok' });
          }}
        />
      )}
      {creating && (
        <NewGoal
          onClose={() => setCreating(false)}
          onSave={g => {
            d({ type: 'goal', goal: { ...g, profile: s.profile } });
            toast({ text: `Meta “${g.name}” criada`, tone: 'ok' });
            setCreating(false);
          }}
        />
      )}
    </div>
  );
}
