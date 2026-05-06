export const THEME = {
  colors: {
    background: '#0B0E14',
    surface: '#151921',
    surfaceSecondary: '#1C222D',
    accent: '#22C55E', // Electric Green
    accentMuted: '#166534',
    text: '#FFFFFF',
    textMuted: '#94A3B8',
    border: '#2D3748',
    danger: '#EF4444',
    warning: '#F59E0B'
  },
  glass: 'bg-white/5 backdrop-blur-md border border-white/10'
};

export const SPORTSBOOKS = [
  { id: 1, name: 'DraftKings', logo: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=128&q=80' },
  { id: 2, name: 'FanDuel', logo: 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?w=128&q=80' },
  { id: 3, name: 'BetMGM', logo: 'https://images.unsplash.com/photo-1518133910546-b6c2fb7d79e3?w=128&q=80' },
  { id: 4, name: 'Caesars Sportsbook', logo: 'https://images.unsplash.com/photo-1511193311914-0346f16efe90?w=128&q=80' }
];

export interface Transaction {
  id: number;
  event_name: string;
  sport: string;
  bet_type: string;
  stake: number;
  payout: number;
  profit_loss: number;
  timestamp: string;
  sportsbook_name: string;
  confidence_score: number;
  status: string;
}
