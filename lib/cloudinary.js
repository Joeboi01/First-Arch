import { v2 as cloudinary } from 'cloudinary';
import { uploadedImagePattern } from './content';

const mediaFolder = 'first-arch-cms';
const connectionString = process.env.CLOUDINARY_URL?.trim();
export const cloudinaryEnabled = Boolean(connectionString);
let settings;

function credentials() {
  if (settings) return settings;
  try {
    const url = new URL(connectionString);
    if (url.protocol !== 'cloudinary:' || !/^[a-zA-Z0-9_-]+$/.test(url.host) || !url.username || !url.password) {
      throw new Error();
    }
    const apiKey = decodeURIComponent(url.username);
    const apiSecret = decodeURIComponent(url.password);
    if (/[<>]/.test(apiKey) || /[<>]/.test(apiSecret)) throw new Error();
    settings = {
      cloud_name: url.host,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    };
    return settings;
  } catch {
    throw new Error('Set CLOUDINARY_URL to the API environment variable from Cloudinary.');
  }
}

export function isCloudinaryImage(key) {
  return uploadedImagePattern.test(key) && key.startsWith('cld-');
}

export function cloudinaryImageUrl(key) {
  if (!cloudinaryEnabled || !isCloudinaryImage(key)) return null;
  return `https://res.cloudinary.com/${credentials().cloud_name}/image/upload/v1/${mediaFolder}/${key}`;
}

export function uploadCloudinaryImage(key, bytes) {
  cloudinary.config(credentials());
  const publicId = `${mediaFolder}/${key.slice(0, -'.webp'.length)}`;
  return new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream({
      public_id: publicId, format: 'webp', overwrite: false, resource_type: 'image', timeout: 20_000,
    }, (error, result) => {
      if (error) reject(error);
      else if (result?.public_id !== publicId || result.format !== 'webp') reject(new Error('Cloudinary returned an unexpected image.'));
      else resolve();
    });
    upload.on('error', reject);
    upload.end(bytes);
  });
}
