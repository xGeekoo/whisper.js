import crypto from 'node:crypto';

console.log('HMAC_KEY=' + crypto.randomBytes(16).toString('hex'));
console.log('CIPHER_KEY=' + crypto.randomBytes(32).toString('hex'));
