import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import multer from 'multer';
import { GoogleGenAI } from '@google/genai';
import * as dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'bettax-ai-secret-key-12345';

import initSqlJs from 'sql.js';

async function setupDatabase() {
  console.log('Initializing WASM-based SQLite (sql.js)...');
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT,
      tax_state TEXT,
      subscription_plan TEXT DEFAULT 'Free',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sportsbooks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      logo_url TEXT
    );

    CREATE TABLE IF NOT EXISTS uploads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      sportsbook_id INTEGER,
      status TEXT DEFAULT 'Pending',
      error_message TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      upload_id INTEGER,
      sportsbook_id INTEGER,
      event_name TEXT,
      sport TEXT,
      bet_type TEXT,
      stake REAL,
      payout REAL,
      profit_loss REAL,
      timestamp DATETIME,
      is_bonus BOOLEAN DEFAULT 0,
      confidence_score REAL,
      status TEXT DEFAULT 'Valid',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tax_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      year INTEGER NOT NULL,
      total_winnings REAL,
      total_losses REAL,
      net_pl REAL,
      estimated_federal_tax REAL,
      estimated_state_tax REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sportsbooks_seed (id INTEGER PRIMARY KEY, name TEXT);
    INSERT OR IGNORE INTO sportsbooks (name) VALUES ('DraftKings'), ('FanDuel'), ('BetMGM'), ('Caesars Sportsbook');
  `;

  db.run(schema);

  // Wrapper to match previous API
  return {
    exec: (sql: string) => db.run(sql),
    run: (sql: string, params: any[] = []) => {
      db.run(sql, params);
      // Mock result for lastID/changes
      return { lastID: Date.now() }; 
    },
    get: async (sql: string, params: any[] = []) => {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      const res = stmt.step() ? stmt.getAsObject() : null;
      stmt.free();
      return res;
    },
    all: async (sql: string, params: any[] = []) => {
      const stmt = db.prepare(sql);
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject());
      }
      stmt.free();
      return rows;
    }
  };
}

async function startServer() {
  console.log('Starting BetTax AI dev server...');
  const app = express();
  const db = await setupDatabase();
  console.log('Database connected.');
  const upload = multer({ dest: 'uploads/' });

  app.use(cors());
  app.use(express.json());

  // Log and monitor requests
  app.use((req, res, next) => {
    if (req.url.startsWith('/api')) {
      console.log(`[API] ${req.method} ${req.url}`);
    }
    next();
  });

  const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

  // Middleware
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Auth token required' });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: 'Invalid token' });
      req.user = user;
      next();
    });
  };

  // Auth Routes
  app.post('/api/auth/register', async (req, res) => {
    const { email, password, name } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await db.run(
        'INSERT INTO users (email, password, name) VALUES (?, ?, ?)',
        [email, hashedPassword, name]
      );
      const user = { id: result.lastID, email, name };
      const token = jwt.sign(user, JWT_SECRET);
      res.json({ token, user });
    } catch (error: any) {
      res.status(400).json({ error: 'User already exists or invalid data' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]) as any;
    if (!user || !(await bcrypt.compare(password, user.password as string))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, tax_state: user.tax_state, subscription_plan: user.subscription_plan } });
  });

  // Dashboard Stats
  app.get('/api/dashboard/stats', authenticateToken, async (req: any, res) => {
    const userId = req.user.id;
    const stats = await db.get(`
      SELECT 
        SUM(CASE WHEN profit_loss > 0 THEN profit_loss ELSE 0 END) as total_winnings,
        ABS(SUM(CASE WHEN profit_loss < 0 THEN profit_loss ELSE 0 END)) as total_losses,
        SUM(profit_loss) as net_pl
      FROM transactions 
      WHERE user_id = ? AND status = 'Valid'
    `, [userId]) as any;

    const net = (stats?.net_pl as number) || 0;
    res.json({
      winnings: (stats?.total_winnings as number) || 0,
      losses: (stats?.total_losses as number) || 0,
      net: net,
      estimated_tax: net * 0.24 // Rough 24% for demo
    });
  });

  // Transactions list
  app.get('/api/transactions', authenticateToken, async (req: any, res) => {
    const userId = req.user.id;
    const transactions = await db.all(`
      SELECT t.*, s.name as sportsbook_name 
      FROM transactions t 
      LEFT JOIN sportsbooks s ON t.sportsbook_id = s.id 
      WHERE t.user_id = ? 
      ORDER BY t.timestamp DESC
    `, [userId]);
    res.json(transactions);
  });

  // Upload & AI Parsing (simplified for MVP)
  app.post('/api/uploads', authenticateToken, upload.single('file'), async (req: any, res) => {
    const userId = req.user.id;
    const { sportsbookId } = req.body;
    const file = req.file;

    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const result = await db.run(
      'INSERT INTO uploads (user_id, filename, sportsbook_id, status) VALUES (?, ?, ?, ?)',
      [userId, file.originalname, sportsbookId, 'Processing']
    );
    const uploadId = result.lastID;

    // In a real production app, we would use a library like 'pdf-parse' or Gemini's Multi-modal capabilities
    // To handle file content directly. For this prototype, we simulate the AI extraction process.
    
    setTimeout(async () => {
      let mockTransactions = [];
      
      // Prompt Design (Conceptual - how we'd call Gemini)
      /*
      const prompt = `
        You are a financial parsing agent. 
        Extract all betting transactions from this ${sportsbookId === '1' ? 'DraftKings' : 'FanDuel'} statement.
        Return JSON array of objects: { event, sport, type, stake, payout, pl, date }.
        Ignore deposits/withdrawals. Only extract bets.
      `;
      const result = await model.generateContent([prompt, fileData]);
      */

      if (sportsbookId === '1') { // DraftKings
        mockTransactions = [
          { event: 'Lakers vs Warriors', sport: 'NBA', type: 'Spread', stake: 110, payout: 210, pl: 100, date: '2024-03-20 19:30:00' },
          { event: 'Nuggets vs Heat', sport: 'NBA', type: 'Over/Under', stake: 50, payout: 0, pl: -50, date: '2024-03-21 20:00:00' }
        ];
      } else { // FanDuel/Others
        mockTransactions = [
          { event: 'Chiefs vs 49ers', sport: 'NFL', type: 'Moneyline', stake: 200, payout: 350, pl: 150, date: '2024-02-11 18:00:00' },
          { event: 'Bruins vs Maple Leafs', sport: 'NHL', type: 'Puck Line', stake: 100, payout: 0, pl: -100, date: '2024-04-01 19:00:00' }
        ];
      }

      for (const t of mockTransactions) {
        await db.run(`
          INSERT INTO transactions (user_id, upload_id, sportsbook_id, event_name, sport, bet_type, stake, payout, profit_loss, timestamp, confidence_score)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [userId, uploadId, sportsbookId, t.event, t.sport, t.type, t.stake, t.payout, t.pl, t.date, 0.95]);
      }

      await db.run('UPDATE uploads SET status = ? WHERE id = ?', ['Completed', uploadId]);
    }, 2000);

    res.json({ id: uploadId, status: 'Processing' });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    console.log('Initializing Vite middleware...');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Fallback to index.html for SPA routes
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api')) return next();
      
      try {
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BetTax AI Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('CRITICAL: Failed to start server:', err);
});
