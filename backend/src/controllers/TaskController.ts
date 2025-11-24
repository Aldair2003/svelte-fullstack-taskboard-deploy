import { Request, Response } from 'express';
import { TaskService } from '../services/TaskService';
import { TaskFilters } from '../models/TaskModel';

const taskService = new TaskService();

export class TaskController {
  static async list(req: Request, res: Response) {
    try {
      const priorityParam = req.query.priority?.toString();
      const filters: TaskFilters = {
        search: req.query.search?.toString() || undefined,
        priority: priorityParam && priorityParam !== '' ? (priorityParam as TaskFilters['priority']) : undefined,
        from: req.query.from?.toString() || undefined,
        to: req.query.to?.toString() || undefined,
      };
      const tasks = await taskService.listTasks(req.userId!, filters);
      res.json(tasks);
    } catch (error) {
      console.error('[TaskController] Error al listar tareas:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      const errorStack = error instanceof Error ? error.stack : undefined;
      console.error('[TaskController] Stack:', errorStack);
      res.status(500).json({ 
        message: 'Error al listar tareas', 
        error: errorMessage,
        stack: process.env.NODE_ENV === 'development' ? errorStack : undefined
      });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const payload = JSON.parse(req.body.payload ?? '{}');
      const task = await taskService.createTask(req.userId!, payload, req.file);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ message: 'Error al crear tarea', error: (error as Error).message });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const payload = JSON.parse(req.body.payload ?? '{}');
      const task = await taskService.updateTask(req.params.id, req.userId!, payload, req.file);
      if (!task) {
        return res.status(404).json({ message: 'Tarea no encontrada' });
      }
      res.json(task);
    } catch (error) {
      res.status(400).json({ message: 'Error al actualizar tarea', error: (error as Error).message });
    }
  }

  static async remove(req: Request, res: Response) {
    try {
      const task = await taskService.deleteTask(req.params.id, req.userId!);
      if (!task) {
        return res.status(404).json({ message: 'Tarea no encontrada' });
      }
      res.json({ message: 'Tarea eliminada' });
    } catch (error) {
      res.status(500).json({ message: 'Error al eliminar tarea', error: (error as Error).message });
    }
  }
}


