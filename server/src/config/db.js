import mongoose from 'mongoose';
import dns from 'dns';
import fs from 'fs';
import path from 'path';
import net from 'net';
import { spawn } from 'child_process';

const findLocalMongodBinary = () => {
  if (process.platform !== 'win32') return 'mongod';

  const baseDir = 'C:\\Program Files\\MongoDB\\Server';
  if (fs.existsSync(baseDir)) {
    const versions = fs.readdirSync(baseDir).sort().reverse();
    for (const ver of versions) {
      const candidate = path.join(baseDir, ver, 'bin', 'mongod.exe');
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
};

const waitForPort = (host, port, timeoutMs = 10000) =>
  new Promise((resolve, reject) => {
    const deadline = Date.now() + timeoutMs;

    const attempt = () => {
      const socket = net.createConnection({ host, port });
      socket.once('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.once('error', () => {
        socket.destroy();
        if (Date.now() > deadline) {
          reject(new Error(`Timed out waiting for MongoDB on ${host}:${port}`));
        } else {
          setTimeout(attempt, 350);
        }
      });
    };

    attempt();
  });

const tryStartLocalMongod = async () => {
  const mongodBin = findLocalMongodBinary();
  if (!mongodBin) return false;

  const dbPath = path.resolve(process.cwd(), '.mongodb-data');
  if (!fs.existsSync(dbPath)) {
    fs.mkdirSync(dbPath, { recursive: true });
  }

  console.log(`Starting local MongoDB daemon (${mongodBin}) at ${dbPath}...`);
  const child = spawn(
    mongodBin,
    ['--dbpath', dbPath, '--port', '27017', '--bind_ip', '127.0.0.1'],
    {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    }
  );
  child.unref();

  await waitForPort('127.0.0.1', 27017, 12000);
  return true;
};

export const connectDB = async () => {
  dns.setServers(['1.1.1.1', '8.8.8.8']);
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/northway_architects';
  const isLocalDefault =
    uri.includes('127.0.0.1:27017') || uri.includes('localhost:27017');

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: isLocalDefault ? 3000 : 10000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    const isRefused =
      err?.message?.includes('ECONNREFUSED') || err?.name === 'MongoServerSelectionError';

    if (isRefused && isLocalDefault && process.env.NODE_ENV !== 'production') {
      const started = await tryStartLocalMongod();
      if (started) {
        const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log(`MongoDB Connected: ${conn.connection.host}/${conn.connection.name}`);
        return conn;
      }
    }

    console.error(`MongoDB Connection Error: ${err.message}`);
    throw err;
  }
};
