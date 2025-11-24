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
  description: string;
  createdAt: string;
  deadline: string;
  priority: Priority;
  completed: boolean;
  attachment?: Attachment | null;
}

export interface TaskFilters {
  search?: string;
  priority?: Priority | '';
  from?: string;
  to?: string;
}

export interface TaskPayload {
  description: string;
  deadline: string;
  priority: Priority;
  completed?: boolean;
}


