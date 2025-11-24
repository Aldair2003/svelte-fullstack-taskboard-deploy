import { firestore as db } from '../utils/firebase';
import admin from 'firebase-admin';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Attachment {
  publicId: string;
  fileUrl: string;
  previewUrl: string;
  mimeType: string;
  size: number;
  resourceType: 'image' | 'raw';
  originalName?: string;
}

export interface Task {
  id: string;
  userId: string;
  description: string;
  createdAt: admin.firestore.Timestamp;
  deadline: admin.firestore.Timestamp;
  priority: Priority;
  completed: boolean;
  attachment?: Attachment;
}

export interface TaskFilters {
  search?: string;
  priority?: Priority;
  from?: string;
  to?: string;
}

export interface TaskInput {
  description: string;
  deadline: string;
  priority: Priority;
  completed?: boolean;
  attachment?: Attachment;
}

const COLLECTION = 'tasks';

// Tipo para Task serializado (con fechas como strings)
export interface SerializedTask {
  id: string;
  userId: string;
  description: string;
  createdAt: string;
  deadline: string;
  priority: Priority;
  completed: boolean;
  attachment?: Attachment;
}

// Función helper para convertir Task de Firestore a formato JSON (convierte Timestamps a strings)
function serializeTask(task: Task): SerializedTask {
  return {
    ...task,
    createdAt: task.createdAt.toDate().toISOString(),
    deadline: task.deadline.toDate().toISOString(),
  };
}

export class TaskModel {
  async list(userId: string, filters: TaskFilters): Promise<SerializedTask[]> {
    try {
      // Obtener todas las tareas del usuario sin orderBy para evitar problemas de índice
      // Ordenaremos en memoria después
      const snapshot = await db
        .collection(COLLECTION)
        .where('userId', '==', userId)
        .get();

      const tasks: Task[] = [];
      const fromDate = filters.from ? new Date(filters.from).getTime() : null;
      const toDate = filters.to ? new Date(filters.to).getTime() : null;

      snapshot.forEach((doc) => {
        const data = doc.data() as Omit<Task, 'id'>;
        
        // Filtrar por búsqueda de texto
        if (filters.search && !data.description.toLowerCase().includes(filters.search.toLowerCase())) {
          return;
        }

        // Filtrar por prioridad
        if (filters.priority && data.priority !== filters.priority) {
          return;
        }

        // Filtrar por fecha (deadline)
        if (fromDate || toDate) {
          const deadlineTime = data.deadline.toMillis();
          if (fromDate && deadlineTime < fromDate) {
            return;
          }
          if (toDate && deadlineTime > toDate) {
            return;
          }
        }

        tasks.push({ id: doc.id, ...data });
      });

      // Ordenar: por deadline si hay filtros de fecha, sino por createdAt (más reciente primero)
      if (filters.from || filters.to) {
        tasks.sort((a, b) => a.deadline.toMillis() - b.deadline.toMillis());
      } else {
        tasks.sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
      }

      // Convertir Timestamps a strings ISO antes de devolver
      return tasks.map(serializeTask) as any;
    } catch (error) {
      console.error('[TaskModel] Error en list:', error);
      throw error;
    }
  }

  async findById(id: string, userId: string): Promise<Task | null> {
    const doc = await db.collection(COLLECTION).doc(id).get();
    if (!doc.exists) return null;

    const data = doc.data() as Omit<Task, 'id'>;
    if (data.userId !== userId) return null;

    const task = { id: doc.id, ...data };
    return serializeTask(task) as any;
  }

  async create(userId: string, input: TaskInput): Promise<SerializedTask> {
    const payload = {
      userId,
      description: input.description,
      createdAt: admin.firestore.Timestamp.now(),
      deadline: admin.firestore.Timestamp.fromDate(new Date(input.deadline)),
      priority: input.priority,
      completed: input.completed ?? false,
      attachment: input.attachment ?? null,
    };

    const docRef = await db.collection(COLLECTION).add(payload);
    const task = {
      id: docRef.id,
      ...(payload as Omit<Task, 'id'>),
    };
    return serializeTask(task);
  }

  async update(id: string, userId: string, input: Partial<TaskInput>): Promise<SerializedTask | null> {
    const docRef = db.collection(COLLECTION).doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return null;
    const data = doc.data() as Omit<Task, 'id'>;
    if (data.userId !== userId) return null;

    const updates: Record<string, unknown> = {};
    if (typeof input.description === 'string') updates.description = input.description;
    if (input.deadline) updates.deadline = admin.firestore.Timestamp.fromDate(new Date(input.deadline));
    if (input.priority) updates.priority = input.priority;
    if (typeof input.completed === 'boolean') updates.completed = input.completed;
    // Solo actualizar attachment si está explícitamente presente en el input
    // (puede ser null para eliminar, o un objeto para actualizar)
    if (input.attachment !== undefined) {
      updates.attachment = input.attachment;
    }

    if (Object.keys(updates).length === 0) {
      const task = { id, ...data };
      return serializeTask(task);
    }

    await docRef.update(updates);
    const updated = await docRef.get();
    const task = { id, ...(updated.data() as Omit<Task, 'id'>) };
    return serializeTask(task);
  }

  async delete(id: string, userId: string): Promise<SerializedTask | null> {
    const docRef = db.collection(COLLECTION).doc(id);
    const doc = await docRef.get();
    if (!doc.exists) return null;
    const data = doc.data() as Omit<Task, 'id'>;
    if (data.userId !== userId) return null;

    const task = { id, ...data };
    await docRef.delete();
    return serializeTask(task);
  }
}


