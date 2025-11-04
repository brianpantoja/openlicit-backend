// src/modules/unspsc/utils/create-upload-dir.util.ts
import * as fs from 'fs';
import * as path from 'path';

export function createUploadsDir(): void {
  const uploadsDir = path.join(process.cwd(), 'uploads', 'unspsc');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log(`Created uploads directory: ${uploadsDir}`);
  }
}
