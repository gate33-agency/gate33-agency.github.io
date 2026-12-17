// Makes the password hash for an editor in the USERS secret. Run: node cms-worker/hash-password.mjs
// It asks for the password without showing it, and prints only the hash (the password is never stored).
import { webcrypto as crypto } from 'node:crypto';
import readline from 'node:readline';
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
rl._writeToOutput = (s) => { if (!s.includes('Password')) rl.output.write('*'); else rl.output.write(s); };
rl.question('Password: ', async (pw) => {
  rl.close();
  if (pw.length < 10) { console.error('\nUse at least 10 characters.'); process.exit(1); }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100000 }, key, 256));
  console.log(`\npbkdf2$100000$${Buffer.from(salt).toString('base64')}$${Buffer.from(bits).toString('base64')}`);
});
