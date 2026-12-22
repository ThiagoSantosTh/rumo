export type Route = 'home' | 'tx' | 'plan' | 'goals' | 'analytics' | 'cards' | 'export';

export type Nav = { go: (r: Route) => void; addTx: (type?: 'in' | 'out') => void };
