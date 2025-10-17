import path from 'node:path';
import { existsSync, mkdirSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import Cryptography from './Cryptography.js';
import { MyFile } from '../types/customTypes.js';

async function uploadFiles(files: MyFile[]) {
  const filesDir = path.join(import.meta.dirname, '..', 'files');

  if (!existsSync(filesDir)) {
    mkdirSync(filesDir, { recursive: true });
  }

  async function uploadFile(fileName: string, fileUrl: string) {
    const res = await fetch(fileUrl);
    if (!res.ok) throw new Error(`Failed to fetch ${fileUrl}`);
    const file = Buffer.from(await res.arrayBuffer());
    const encryptFile = Cryptography.encryptFile(file);
    await writeFile(
      path.join(import.meta.dirname, '..', 'files', fileName),
      encryptFile
    );
  }

  await Promise.all(
    files
      .filter(
        (file): file is MyFile & { fileUrl: string } =>
          typeof file.fileUrl === 'string'
      )
      .map(file => uploadFile(file.fileName, file.fileUrl))
  );
}

export default uploadFiles;
