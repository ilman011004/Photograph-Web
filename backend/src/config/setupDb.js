import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { initDatabase, isPostgresConnected, getDbStatus, closePool } from './db.js';
import { initSettings } from '../services/settings.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

async function runSetup() {
  console.log('=== MALENS CREATIVE — PostgreSQL Setup ===');
  await initDatabase();
  if (isPostgresConnected()) {
    await initSettings();
  }
  const status = getDbStatus();
  console.log('Status:', status.message);
  await closePool();
  process.exit(isPostgresConnected() ? 0 : 1);
}

runSetup();
