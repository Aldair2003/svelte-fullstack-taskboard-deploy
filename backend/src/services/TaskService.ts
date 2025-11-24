import { CloudinaryService } from './CloudinaryService';
import { TaskModel, TaskFilters, TaskInput, SerializedTask } from '../models/TaskModel';
import { Express } from 'express';

export class TaskService {
  constructor(
    private readonly taskModel = new TaskModel(),
    private readonly cloudinary = new CloudinaryService()
  ) {}

  listTasks(userId: string, filters: TaskFilters) {
    return this.taskModel.list(userId, filters);
  }

  async createTask(userId: string, payload: TaskInput, file?: Express.Multer.File): Promise<SerializedTask> {
    const attachment = file
      ? await this.uploadAttachment(userId, file)
      : payload.attachment;

    return this.taskModel.create(userId, {
      ...payload,
      attachment,
    });
  }

  async updateTask(
    id: string,
    userId: string,
    payload: Partial<TaskInput & { removeAttachment?: boolean }>,
    file?: Express.Multer.File
  ): Promise<SerializedTask | null> {
    // Obtener la tarea existente para preservar el archivo si no se envía uno nuevo
    const existing = await this.taskModel.findById(id, userId);
    if (!existing) return null;

    let attachment: TaskInput['attachment'] = existing.attachment; // Preservar el archivo existente por defecto

    if (file) {
      // Si hay un archivo nuevo, eliminar el existente y subir el nuevo
      if (existing.attachment) {
        await this.cloudinary.deleteFile(existing.attachment.publicId, existing.attachment.resourceType);
      }
      attachment = await this.uploadAttachment(userId, file);
    } else if (payload.removeAttachment === true) {
      // Si se solicita explícitamente eliminar el archivo
      if (existing.attachment) {
        await this.cloudinary.deleteFile(existing.attachment.publicId, existing.attachment.resourceType);
      }
      attachment = undefined;
    } else if ('attachment' in payload) {
      // Si se especifica explícitamente attachment en el payload
      // Si es null o undefined, eliminar el archivo
      attachment = payload.attachment;
      // Si se está eliminando el archivo, borrarlo de Cloudinary
      if (!attachment && existing.attachment) {
        await this.cloudinary.deleteFile(existing.attachment.publicId, existing.attachment.resourceType);
      }
    }
    // Si no hay archivo nuevo y no se especifica attachment en el payload, mantener el existente

    // Solo incluir attachment en el payload si se especificó explícitamente o si hay un archivo nuevo
    const { removeAttachment, ...updatePayload } = payload;
    if (file || payload.removeAttachment === true || 'attachment' in payload) {
      updatePayload.attachment = attachment;
    }

    return this.taskModel.update(id, userId, updatePayload);
  }

  async deleteTask(id: string, userId: string): Promise<SerializedTask | null> {
    const deleted = await this.taskModel.delete(id, userId);
    if (deleted?.attachment) {
      await this.cloudinary.deleteFile(deleted.attachment.publicId, deleted.attachment.resourceType);
    }
    return deleted;
  }

  private async uploadAttachment(userId: string, file: Express.Multer.File) {
    const folder = `tasks/${userId}`;
    // Limpiar el nombre del archivo: quitar la extensión porque Cloudinary la agrega automáticamente
    const fileNameWithoutExt = file.originalname.replace(/\.[^/.]+$/, '');
    // Generar un nombre único para evitar conflictos (sin extensión)
    const uniqueFileName = `${fileNameWithoutExt}_${Date.now()}`;
    
    const result = await this.cloudinary.uploadFile(file.buffer, uniqueFileName, file.mimetype, folder);
    const resourceType: 'image' | 'raw' = result.resource_type === 'raw' ? 'raw' : 'image';
    
    // Para imágenes, usar la URL segura directamente
    // Para documentos, generar URL de preview de la primera página
    const previewUrl = file.mimetype.startsWith('image/')
      ? result.secure_url
      : this.cloudinary.buildPreviewUrl(result.public_id);

    return {
      publicId: result.public_id,
      fileUrl: result.secure_url,
      previewUrl,
      mimeType: file.mimetype,
      size: file.size,
      resourceType,
      originalName: file.originalname,
    };
  }
}


