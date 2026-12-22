import { useState, useRef, useEffect } from 'react';
import { Home as HomeIc, ListOrdered, Plus, CalendarRange, Target } from 'lucide-react';
import { Toasts } from './components/Toasts';
import { AddTx } from './screens/AddTx';
import { Analytics } from './screens/Analytics';
import { Cards } from './screens/Cards';
import { ExportScreen } from './screens/ExportScreen';
import { Goals } from './screens/Goals';
import { Home } from './screens/Home';
import { Plan } from './screens/Plan';
import { Transactions } from './screens/Transactions';
import { AppProvider } from './store';
import { type Route } from './types';

const ROUTES: Route[] = ['home', 'tx', 'plan', 'goals', 'analytics', 'cards', 'export'];

const read = (): Route => {
  const h = location.hash.slice(1) as Route;
  return ROUTES.includes(h) ? h : 'home';
};

function Shell() {
  const [route, setRoute] = useState<Route>(read);
  const [add, setAdd] = useState<null | 'in' | 'out'>(null);
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = () => setRoute(read());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  const go = (r: Route) => {
    if (location.hash.slice(1) !== r) location.hash = r;
    setRoute(r);
    scroller.current?.scrollTo(0, 0);
  };
  const nav = { go, addTx: (t: 'in' | 'out' = 'out') => setAdd(t) };
  const tab = (r: Route) =>
    route === r || (r === 'home' && ['analytics', 'cards', 'export'].includes(route));
  return (
    <div className="stage">
      <aside className="about">
        <span className="logo">
          <i />
          Rumo
        </span>
        <h2>Finanças pessoais e da sua empresa, no mesmo lugar.</h2>
        <p>
          Protótipo mobile funcional: receitas e despesas, cartões e contas, planejamento mensal,
          metas, fluxo de caixa e exportação de relatórios. Tudo calculado de verdade a partir dos
          lançamentos.
        </p>
        <ul>
          <li>
            Toque no <b>+</b> para lançar uma despesa parcelada
          </li>
          <li>
            Troque entre <b>Pessoal</b> e <b>Minha empresa</b>
          </li>
          <li>
            Ajuste limites em <b>Planejar</b> e simule aportes em <b>Metas</b>
          </li>
        </ul>
        <small>Design e código: Thiago Santos</small>
      </aside>
      <div className="phone">
        <div className="statusbar">
          <b>9:41</b>
          <span>●●● ▮</span>
        </div>
        <div className="scroll" ref={scroller} key={route}>
          {route === 'home' && <Home nav={nav} />}
          {route === 'tx' && <Transactions nav={nav} />}
          {route === 'plan' && <Plan nav={nav} />}
          {route === 'goals' && <Goals />}
          {route === 'analytics' && <Analytics nav={nav} />}
          {route === 'cards' && <Cards nav={nav} />}
          {route === 'export' && <ExportScreen nav={nav} />}
        </div>
        <nav className="tabbar" aria-label="Navegação">
          <button className={tab('home') ? 'on' : ''} onClick={() => go('home')}>
            <HomeIc size={21} />
            <span>Início</span>
          </button>
          <button className={tab('tx') ? 'on' : ''} onClick={() => go('tx')}>
            <ListOrdered size={21} />
            <span>Extrato</span>
          </button>
          <button className="fab" onClick={() => setAdd('out')} aria-label="Novo lançamento">
            <Plus size={26} />
          </button>
          <button className={tab('plan') ? 'on' : ''} onClick={() => go('plan')}>
            <CalendarRange size={21} />
            <span>Planejar</span>
          </button>
          <button className={tab('goals') ? 'on' : ''} onClick={() => go('goals')}>
            <Target size={21} />
            <span>Metas</span>
          </button>
        </nav>
        {add && <AddTx initial={add} onClose={() => setAdd(null)} />}
        <Toasts />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
