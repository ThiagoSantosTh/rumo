import { ChevronLeft, EyeOff, Eye, Bell } from 'lucide-react';
import { useApp } from '../store';
import { type Nav, type Route } from '../types';

export function Header({ title, nav, back }: { title?: string; nav: Nav; back?: Route }) {
  const { s, d } = useApp();
  if (title)
    return (
      <header className="top">
        <button className="ibtn" onClick={() => nav.go(back ?? 'home')} aria-label="Voltar">
          <ChevronLeft size={20} />
        </button>
        <h1>{title}</h1>
        <span className="ibtn ghost" />
      </header>
    );
  return (
    <header className="top home-top">
      <span className="avatar">TS</span>
      <div className="hello">
        <small>Bom te ver,</small>
        <b>Thiago</b>
      </div>
      <button
        className="ibtn"
        onClick={() => d({ type: 'hide' })}
        aria-label={s.hide ? 'Mostrar valores' : 'Ocultar valores'}
      >
        {s.hide ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
      <button className="ibtn dot" aria-label="Notificações">
        <Bell size={18} />
      </button>
    </header>
  );
}
