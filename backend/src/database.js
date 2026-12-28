import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, openSync, readdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import mysql from 'mysql2/promise';
import { DB_NAME, ROOT } from './config.js';

const LOCAL_PORT = 3307;
const usesOwnServer = Boolean(process.env.DB_HOST);
const connection = usesOwnServer
  ? { host: process.env.DB_HOST, port: Number(process.env.DB_PORT || 3306), user: process.env.DB_USER, password: process.env.DB_PASSWORD }
  : { host: '127.0.0.1', port: LOCAL_PORT, user: 'root' };

function findMysqld() {
  const mamp = '/Applications/MAMP/Library/bin';
  const windows = path.join(process.env.ProgramFiles ?? 'C:\\Program Files', 'MySQL');
  const candidates = [
    process.env.MYSQLD_PATH,
    ...(process.env.PATH ?? '').split(path.delimiter).map((folder) => path.join(folder, process.platform === 'win32' ? 'mysqld.exe' : 'mysqld')),
    '/usr/sbin/mysqld', '/usr/local/mysql/bin/mysqld', '/opt/homebrew/bin/mysqld',
    ...(existsSync(mamp) ? readdirSync(mamp).filter((name) => /^mysql8\d/.test(name)).map((name) => path.join(mamp, name, 'bin/mysqld')) : []),
    ...(existsSync(windows) ? readdirSync(windows).filter((name) => /Server 8/.test(name)).map((name) => path.join(windows, name, 'bin/mysqld.exe')) : []),
  ];
  return candidates.find((file) => file && existsSync(file));
}

async function isAlive() {
  try { const test = await mysql.createConnection(connection); await test.end(); return true; } catch { return false; }
}

/** Démarre une base privée, visible seulement depuis cet ordinateur. Ne touche pas aux bases de MAMP. */
async function startLocalServer() {
  if (await isAlive()) return;
  const mysqld = findMysqld();
  if (!mysqld) throw new Error('MySQL 8 est introuvable. Installez-le, ou indiquez votre serveur dans le fichier .env (voir .env.example).');
  const folder = path.join(ROOT, '.mysql');
  const data = path.join(folder, 'data');
  if (!existsSync(data)) {
    mkdirSync(folder, { recursive: true });
    const init = spawnSync(mysqld, ['--no-defaults', '--initialize-insecure', `--datadir=${data}`], { encoding: 'utf8' });
    if (init.status !== 0) throw new Error(`La base n’a pas pu être créée :\n${init.stderr}`);
  }
  const log = openSync(path.join(folder, 'mysql.log'), 'a');
  spawn(mysqld, [
    '--no-defaults', `--datadir=${data}`, `--port=${LOCAL_PORT}`, '--bind-address=127.0.0.1', '--mysqlx=OFF', '--skip-log-bin',
    `--socket=${path.join(os.tmpdir(), 'lafia-mysql.sock')}`, `--pid-file=${path.join(folder, 'mysql.pid')}`,
    '--innodb-buffer-pool-size=512M', '--innodb-flush-log-at-trx-commit=2',
  ], { detached: true, stdio: ['ignore', log, log] }).unref();
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await isAlive()) return;
    await new Promise((resolve) => { setTimeout(resolve, 500); });
  }
  throw new Error('La base n’a pas démarré. Regardez le fichier .mysql/mysql.log.');
}

export async function openDatabase(name = DB_NAME) {
  if (!usesOwnServer) await startLocalServer();
  const admin = await mysql.createConnection(connection);
  await admin.query('CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4', [name]);
  await admin.end();
  return mysql.createPool({ ...connection, database: name, dateStrings: true, connectionLimit: 6 });
}
