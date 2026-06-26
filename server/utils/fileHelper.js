import fs from 'fs';
import path from 'path';

/**
 * Saves a base64 string as a file in the uploads directory.
 * @param {string} base64String 
 * @param {string} subDir 
 * @param {string} entityId 
 * @returns {string|null} The relative file path or null if failed.
 */
export const saveBase64File = (base64String, subDir, entityId) => {
  if (!base64String || !base64String.includes('base64')) return null;

  try {
    const format = base64String.split(';')[0].split('/')[1];
    const base64Data = base64String.split(';base64,').pop();
    const fileName = `${subDir}_${entityId}_${Date.now()}.${format}`;
    const filePath = path.join('uploads', fileName);
    
    if (!fs.existsSync('uploads')) {
      fs.mkdirSync('uploads');
    }

    fs.writeFileSync(filePath, base64Data, { encoding: 'base64' });
    return filePath.replace(/\\/g, '/'); 
  } catch (error) {
    console.error('[ STORAGE_ERROR ]: File crystallization failed.', error);
    return null;
  }
};

/**
 * Removes a file from the disk.
 * @param {string} filePath 
 */
export const removeFile = (filePath) => {
  if (!filePath) return;
  try {
    const absolutePath = path.resolve(filePath);
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
      console.log(`[ STORAGE ]: File ${filePath} purged from disk.`);
    }
  } catch (error) {
    console.error('[ STORAGE_ERROR ]: File purge failed.', error);
  }
};
