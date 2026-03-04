import Router from 'koa-router';
import { UserController } from '../controllers/UserController';
import { authMiddleware, adminOnly } from '../middleware/authMiddleware';

const router = new Router();
const userController = new UserController();

// Публичные маршруты
router.post('/register', userController.register);
router.post('/login', userController.login);

// Защищённые маршруты
router.get('/users/:id', authMiddleware, userController.getUserById);
router.get('/users', authMiddleware, adminOnly, userController.getAllUsers);
router.patch('/users/:id/toggle-status', authMiddleware, userController.toggleUserStatus);

export default router;