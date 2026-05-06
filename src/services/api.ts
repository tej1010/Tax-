import { Transaction } from '../constants';

const MOCK_USER = {
  id: 1,
  name: "Bettor Pro",
  email: "demo@bettax.ai",
  tax_state: "New York",
  subscription_plan: "Pro"
};

const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 1, event_name: 'Lakers vs Warriors', sport: 'NBA', bet_type: 'Spread', stake: 110, payout: 210, profit_loss: 100, timestamp: '2024-03-20T19:30:00Z', sportsbook_name: 'DraftKings', confidence_score: 0.98, status: 'Valid' },
  { id: 2, event_name: 'Nuggets vs Heat', sport: 'NBA', bet_type: 'Over/Under', stake: 50, payout: 0, profit_loss: -50, timestamp: '2024-03-21T20:00:00Z', sportsbook_name: 'DraftKings', confidence_score: 1.0, status: 'Valid' },
  { id: 3, event_name: 'Chiefs vs 49ers', sport: 'NFL', bet_type: 'Moneyline', stake: 200, payout: 350, profit_loss: 150, timestamp: '2024-02-11T18:00:00Z', sportsbook_name: 'FanDuel', confidence_score: 0.95, status: 'Valid' },
  { id: 4, event_name: 'Bruins vs Maple Leafs', sport: 'NHL', bet_type: 'Puck Line', stake: 100, payout: 0, profit_loss: -100, timestamp: '2024-04-01T19:00:00Z', sportsbook_name: 'FanDuel', confidence_score: 0.88, status: 'Review' }
];

export const mockApi = {
  login: async () => {
    // Artificial delay for realism
    await new Promise(r => setTimeout(r, 800));
    return { user: MOCK_USER, token: 'static-mock-token' };
  },
  register: async () => {
    await new Promise(r => setTimeout(r, 800));
    return { user: MOCK_USER, token: 'static-mock-token' };
  },
  getStats: async () => {
    await new Promise(r => setTimeout(r, 400));
    const net = MOCK_TRANSACTIONS.reduce((acc, curr) => acc + curr.profit_loss, 0);
    const winnings = MOCK_TRANSACTIONS.filter(t => t.profit_loss > 0).reduce((acc, curr) => acc + curr.profit_loss, 0);
    const losses = Math.abs(MOCK_TRANSACTIONS.filter(t => t.profit_loss < 0).reduce((acc, curr) => acc + curr.profit_loss, 0));
    return { winnings, losses, net, estimated_tax: net * 0.24 };
  },
  getTransactions: async () => {
    await new Promise(r => setTimeout(r, 400));
    return MOCK_TRANSACTIONS;
  },
  uploadFile: async () => {
    await new Promise(r => setTimeout(r, 3000)); // Simulate AI parsing
    return { id: Date.now(), status: 'Completed' };
  }
};
