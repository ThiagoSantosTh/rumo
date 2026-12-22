import { useState } from 'react';
import { Seg } from '../components/Seg';
import { Sheet } from '../components/Sheet';
import { CATS, iso, today, nid, addMonths, brl, type Tx } from '../data';
import { useApp } from '../store';

export function AddTx({ initial, onClose }: { initial: 'in' | 'out'; onClose: () => void }) {
  const { s, d, toast, accounts, cards, now } = useApp();
  const [type, setType] = useState<'in' | 'out'>(initial);
  const [cents, setCents] = useState(0);
  const [desc, setDesc] = useState('');
  const cats = Object.entries(CATS)
    .filter(([, c]) => c.type === type)
    .map(([k]) => k)
    .filter(k =>
      s.profile === 'empresa'
        ? [
            'Vendas',
            'Rendimentos',
            'Fornecedores',
            'Impostos',
            'Marketing',
            'Ferramentas',
            'Transporte',
          ].includes(k)
        : !['Vendas', 'Fornecedores', 'Impostos', 'Marketing', 'Ferramentas'].includes(k),
    );
  const [cat, setCat] = useState(cats[0]);
  const sources = [
    ...accounts.map(a => ({ id: a.id, name: a.name, card: false })),
    ...(type === 'out' ? cards.map(c => ({ id: c.id, name: c.name, card: true })) : []),
  ];
  const [src, setSrc] = useState(sources[0]?.id);
  const [when, setWhen] = useState<'hoje' | 'ontem' | 'outro'>('hoje');
  const [date, setDate] = useState(now);
  const [inst, setInst] = useState(1);
  const [rec, setRec] = useState(false);
  const isCard = sources.find(x => x.id === src)?.card;
  const amount = cents / 100;
  const key = (k: string) =>
    setCents(c =>
      k === '⌫'
        ? Math.floor(c / 10)
        : k === '00'
          ? Math.min(c * 100, 99999999)
          : Math.min(c * 10 + Number(k), 99999999),
    );
  const valid = amount > 0 && !!cat && !!src;
  const save = () => {
    const dt =
      when === 'hoje' ? now : when === 'ontem' ? iso(new Date(today().getTime() - 864e5)) : date;
    const n = isCard && type === 'out' ? inst : 1;
    const g = nid('g');
    const base = {
      profile: s.profile,
      type,
      cat,
      desc: desc.trim() || cat,
      recurring: rec,
      ...(isCard ? { cardId: src } : { accountId: src }),
    };
    const txs: Tx[] = Array.from({ length: n }, (_, i) => ({
      ...base,
      id: nid('t'),
      amount: Math.round((amount / n) * 100) / 100,
      date: addMonths(dt, i),
      ...(n > 1 ? { inst: { n, i: i + 1, group: g } } : {}),
    }));
    d({ type: 'addTx', txs });
    toast({
      text: `${type === 'in' ? 'Receita' : 'Despesa'} de ${brl(amount)} registrada${n > 1 ? ` em ${n}x` : ''}`,
      tone: 'ok',
      action: { label: 'Desfazer', run: () => d({ type: 'delTx', id: txs[0].id }) },
    });
    onClose();
  };
  return (
    <Sheet
      title={type === 'in' ? 'Nova receita' : 'Nova despesa'}
      onClose={onClose}
      footer={
        <button
          className={`btn full ${type === 'in' ? 'inc' : 'primary'}`}
          disabled={!valid}
          onClick={save}
        >
          Salvar {type === 'in' ? 'receita' : 'despesa'}
        </button>
      }
    >
      <Seg
        value={type}
        onChange={t => {
          setType(t);
          const c2 = Object.entries(CATS).find(([, c]) => c.type === t)?.[0];
          if (c2) setCat(c2);
          setInst(1);
        }}
        options={[
          { id: 'out', label: 'Despesa' },
          { id: 'in', label: 'Receita' },
        ]}
      />
      <div className={`amount ${type}`}>
        <small>Valor</small>
        <b>{brl(amount)}</b>
        {inst > 1 && amount > 0 && (
          <span>
            {inst}x de {brl(amount / inst)}
          </span>
        )}
      </div>
      <div className="keypad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', '⌫'].map(k => (
          <button key={k} onClick={() => key(k)} aria-label={k === '⌫' ? 'Apagar' : k}>
            {k}
          </button>
        ))}
      </div>
      <label className="field">
        <span>Descrição</span>
        <input
          value={desc}
          onChange={e => setDesc(e.target.value)}
          placeholder={type === 'in' ? 'Ex.: Projeto freelance' : 'Ex.: Mercado do mês'}
          maxLength={40}
        />
      </label>
      <span className="lab">Categoria</span>
      <div className="cat-grid">
        {cats.map(c => (
          <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>
            <span>{CATS[c].emoji}</span>
            {c}
          </button>
        ))}
      </div>
      <span className="lab">{type === 'in' ? 'Recebido em' : 'Pago com'}</span>
      <div className="chips wrap">
        {sources.map(x => (
          <button
            key={x.id}
            className={src === x.id ? 'on' : ''}
            onClick={() => {
              setSrc(x.id);
              if (!x.card) setInst(1);
            }}
          >
            {x.card ? '💳 ' : '🏦 '}
            {x.name}
          </button>
        ))}
      </div>
      <span className="lab">Data</span>
      <div className="chips">
        {(
          [
            ['hoje', 'Hoje'],
            ['ontem', 'Ontem'],
            ['outro', 'Outra data'],
          ] as const
        ).map(([k, l]) => (
          <button key={k} className={when === k ? 'on' : ''} onClick={() => setWhen(k)}>
            {l}
          </button>
        ))}
      </div>
      {when === 'outro' && (
        <input
          type="date"
          className="date"
          value={date}
          max={addMonths(now, 12)}
          onChange={e => e.target.value && setDate(e.target.value)}
        />
      )}
      {isCard && type === 'out' && (
        <div className="toggle-row">
          <div>
            <b>Parcelar</b>
            <small>{inst > 1 ? `${inst} parcelas nas próximas faturas` : 'À vista'}</small>
          </div>
          <div className="stepper">
            <button onClick={() => setInst(n => Math.max(1, n - 1))} aria-label="Menos parcelas">
              −
            </button>
            <b>{inst}x</b>
            <button onClick={() => setInst(n => Math.min(24, n + 1))} aria-label="Mais parcelas">
              +
            </button>
          </div>
        </div>
      )}
      <label className="toggle-row">
        <div>
          <b>Repetir todo mês</b>
          <small>Para contas fixas como aluguel e assinaturas</small>
        </div>
        <input
          type="checkbox"
          className="switch"
          checked={rec}
          onChange={e => setRec(e.target.checked)}
        />
      </label>
    </Sheet>
  );
}
