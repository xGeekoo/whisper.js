import 'dotenv/config';
import crypto from 'node:crypto';
import { Buffer } from 'node:buffer';

class Cryptography {
  static hashMessage(message: string) {
    const hash = crypto
      .createHmac('sha256', process.env.HMAC_KEY!)
      .update(message)
      .digest('hex');

    return hash;
  }

  static encryptMessage(message: string) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-cbc',
      Buffer.from(process.env.CIPHER_KEY!, 'hex'),
      iv
    );
    const encrypted =
      cipher.update(message, 'utf-8', 'hex') + cipher.final('hex');

    return `${iv.toString('hex')}:${encrypted}`;
  }

  static decryptMessage(message: string) {
    const [iv, encrypted] = message.split(':');
    if (!iv || !encrypted) throw new Error('Invalid cipher message syntax');

    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      Buffer.from(process.env.CIPHER_KEY!, 'hex'),
      Buffer.from(iv, 'hex')
    );
    const decrypted =
      decipher.update(encrypted, 'hex', 'utf-8') + decipher.final('utf-8');

    return decrypted;
  }

  static encryptFile(file: Buffer) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-cbc',
      Buffer.from(process.env.CIPHER_KEY!, 'hex'),
      iv
    );
    const encrypted = Buffer.concat([iv, cipher.update(file), cipher.final()]);

    return encrypted;
  }

  static decryptFile(file: Buffer) {
    const iv = file.subarray(0, 16);
    file = file.subarray(16);

    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      Buffer.from(process.env.CIPHER_KEY!, 'hex'),
      iv
    );
    const decrypted = Buffer.concat([decipher.update(file), decipher.final()]);

    return decrypted;
  }
}

export default Cryptography;
