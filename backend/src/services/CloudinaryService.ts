import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.error('[Cloudinary] Error: Faltan variables de entorno de Cloudinary');
  console.error('[Cloudinary] CLOUDINARY_CLOUD_NAME:', cloudName || 'NO DEFINIDO');
  console.error('[Cloudinary] CLOUDINARY_API_KEY:', apiKey ? 'DEFINIDO' : 'NO DEFINIDO');
  console.error('[Cloudinary] CLOUDINARY_API_SECRET:', apiSecret ? 'DEFINIDO' : 'NO DEFINIDO');
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
});

export type CloudinaryUploadResult = Pick<
  UploadApiResponse,
  'secure_url' | 'public_id' | 'resource_type' | 'bytes' | 'format'
>;

export class CloudinaryService {
  async uploadFile(
    buffer: Buffer,
    filename: string,
    mimeType: string,
    folder: string
  ): Promise<CloudinaryUploadResult> {
    const resourceType = mimeType.startsWith('image/') ? 'image' : 'raw';
    
    // Asegurarse de que el filename no tenga extensión duplicada
    // Cloudinary agregará la extensión automáticamente basándose en el formato detectado
    let publicId = filename;
    
    // Si el filename ya tiene extensión, quitarla para evitar duplicación
    const extensionMatch = filename.match(/\.([^.]+)$/);
    if (extensionMatch) {
      // Quitar la extensión existente
      publicId = filename.replace(/\.[^/.]+$/, '');
    }

    return new Promise((resolve, reject) => {
      // Opciones de optimización para imágenes
      const uploadOptions: any = {
        folder,
        resource_type: resourceType,
        public_id: publicId,
        overwrite: false,
        invalidate: true,
        // Optimizaciones automáticas para imágenes
        ...(resourceType === 'image' ? {
          quality: 'auto:good', // Optimización automática de calidad
          fetch_format: 'auto', // Formato automático (WebP cuando sea posible)
          flags: ['progressive'], // Imágenes progresivas para carga más rápida
        } : {}),
      };

      const uploadStream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error || !result) {
            console.error('[Cloudinary] Error uploading file:', error);
            return reject(error);
          }

          resolve({
            secure_url: result.secure_url,
            public_id: result.public_id,
            resource_type: result.resource_type,
            bytes: result.bytes,
            format: result.format,
          });
        }
      );

      uploadStream.end(buffer);
    });
  }

  async deleteFile(publicId: string, resourceType: 'image' | 'raw'): Promise<void> {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  }

  buildPreviewUrl(publicId: string): string {
    return cloudinary.url(publicId, {
      transformation: [
        {
          page: 1,
          width: 400,
          height: 280,
          crop: 'fill',
          format: 'jpg',
        },
      ],
      resource_type: 'image',
    });
  }
}


