import { Trash2 } from 'lucide-react';
import { type Tx } from '../data';
import { useApp } from '../store';
import { CatIcon } from './CatIcon';
import { Money } from './Money';

export function TxRow({ t, onDel }: { t: Tx; onDel?: () => void }) {
  const { cards, accounts } = useApp();
  const src = t.cardId
    ? cards.find(c => c.id === t.cardId)?.name
    : accounts.find(a => a.id === t.accountId)?.name;
  return (
    <div className="txrow">
      <CatIcon cat={t.cat} />
      <div className="tx-m">
        <b>
          {t.desc}
          {t.inst && (
            <em>
              {' '}
              {t.inst.i}/{t.inst.n}
            </em>
          )}
        </b>
        <small>
          {t.cat} · {src}
          {t.recurring ? ' · fixa' : ''}
        </small>
      </div>
      <Money
        v={t.type === 'in' ? t.amount : -t.amount}
        sign
        cls={t.type === 'in' ? 'pos' : 'neg'}
      />
      {onDel && (
        <button className="del" onClick={onDel} aria-label="Excluir">
          <Trash2 size={15} />
        </button>
      )}
    </div>
  );
}
