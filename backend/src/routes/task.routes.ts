import { Router } from 'express';
import multer from 'multer';
import { TaskController } from '../controllers/TaskController';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/', TaskController.list);
router.post('/', upload.single('file'), TaskController.create);
router.put('/:id', upload.single('file'), TaskController.update);
router.delete('/:id', TaskController.remove);

export default router;


