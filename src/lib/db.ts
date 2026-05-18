// ================================================
// JSON "DATABASE" — data/test-cases.json faylida saqlanadi
// ================================================

import fs from 'fs';
import path from 'path';
import { TestCase } from './types';

const DB_PATH = path.join(process.cwd(), 'data', 'test-cases.json');

function ensureDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([], null, 2));
}

export function getAll(): TestCase[] {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw) as TestCase[];
}

export function getById(id: string): TestCase | undefined {
  return getAll().find(tc => tc.id === id);
}

export function save(tc: TestCase): void {
  const all = getAll();
  const idx = all.findIndex(t => t.id === tc.id);
  if (idx >= 0) all[idx] = tc;
  else all.push(tc);
  fs.writeFileSync(DB_PATH, JSON.stringify(all, null, 2));
}

export function deleteById(id: string): void {
  const filtered = getAll().filter(tc => tc.id !== id);
  fs.writeFileSync(DB_PATH, JSON.stringify(filtered, null, 2));
}
