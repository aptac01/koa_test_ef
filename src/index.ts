import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import 'reflect-metadata';
import { AppDataSource } from './db/dataSource';
import userRouter from './routes/userRoutes';
// todo теперь надо разобраться, как запустить эту шляпу в докере для прода

async function startServer() {
    try {
        // 1. Сначала подключаемся к БД
        console.log('Connecting to database...');
        await AppDataSource.initialize();
        console.log('Database connected successfully');

        console.log('connection status:', AppDataSource.isInitialized);

        // 2. Только после этого создаём приложение и сервисы
        const app = new Koa();

        // Middleware
        app.use(bodyParser());

        // Регистрация маршрутов
        app.use(userRouter.routes()).use(userRouter.allowedMethods());

        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

startServer();