// Створює кореневий .env з .env.example і підставляє випадковий JWT_SECRET.
// Якщо .env уже є, нічого не змінює.
import { randomBytes } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';

const rootDir = new URL('..', import.meta.url);
const examplePath = new URL('.env.example', rootDir);
const envPath = new URL('.env', rootDir);

if (existsSync(envPath)) {
  console.log('.env already exists, left unchanged');
} else {
  copyFileSync(examplePath, envPath);
  const secret = randomBytes(32).toString('hex');
  const text = readFileSync(envPath, 'utf8').replace(
    /^JWT_SECRET=.*$/m,
    () => `JWT_SECRET=${secret}`,
  );
  writeFileSync(envPath, text);
  console.log('.env created with a new JWT_SECRET');
}
