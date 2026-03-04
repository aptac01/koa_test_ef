import jwt from 'jsonwebtoken';
import { Context } from 'koa';

export const authMiddleware = async (ctx: Context, next: () => Promise<void>) => {
    const token = ctx.headers.authorization?.split(' ')[1];

    if (!token) {
        ctx.status = 401;
        ctx.body = { error: 'Authentication required' };
        return;
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
            userId: number;
            role: string;
        };
        ctx.state.user = decoded;
        await next();
    } catch (error) {
        ctx.status = 401;
        ctx.body = { error: 'Invalid token' };
    }
};

export const adminOnly = async (ctx: Context, next: () => Promise<void>) => {
    if (ctx.state.user?.role !== 'admin') {
        ctx.status = 403;
        ctx.body = { error: 'Admin access required' };
        return;
    }
    await next();
};