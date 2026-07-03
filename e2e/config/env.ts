import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}. Copy .env.example to .env.`);
  }
  return value;
}

function withDefault(name: string, fallback: string): string {
  return process.env[name] || fallback;
}

/** Single source of env truth — import ENV, never read process.env elsewhere. */
export const ENV = {
  baseURL: withDefault('BASE_URL', 'http://localhost:5173'),
  apiURL: withDefault('API_URL', 'http://localhost:3001'),
  demoUser: {
    email: required('DEMO_EMAIL'),
    password: required('DEMO_PASSWORD'),
    name: withDefault('DEMO_NAME', 'Demo User'),
  },
  adminUser: {
    email: required('ADMIN_EMAIL'),
    password: required('ADMIN_PASSWORD'),
  },
};
