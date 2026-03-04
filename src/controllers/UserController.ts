import { Context } from 'koa';
import { UserService } from '../services/UserService';
import { RegisterUserData, LoginData } from '../types/userTypes';

export class UserController {
    private userService = new UserService();

    register = async (ctx: Context) => {
        try {
            const userData = ctx.request.body as RegisterUserData;

            // Валидация обязательных полей
            if (!userData.fullName || !userData.birthDate || !userData.email || !userData.password) {
                ctx.status = 400;
                ctx.body = { error: 'Missing required fields' };
                return;
            }

            const user = await this.userService.register(userData);
            ctx.status = 201;
            ctx.body = user;
        } catch (error: any) {
            ctx.status = error.status || 400;
            ctx.body = { error: error.message };
        }
    };

    login = async (ctx: Context) => {
        try {
            const loginData = ctx.request.body as LoginData;

            if (!loginData.email || !loginData.password) {
                ctx.status = 400;
                ctx.body = { error: 'Email and password are required' };
                return;
            }

            const result = await this.userService.login(loginData.email, loginData.password);
            ctx.body = result;
        } catch (error: any) {
            ctx.status = 400;
            ctx.body = { error: error.message };
        }
    };

    getUserById = async (ctx: Context) => {
        try {
            const userId = parseInt(ctx.params.id, 10);
            const requestingUserId = ctx.state.user.userId;
            const role = ctx.state.user.role;

            const user = await this.userService.getUserById(userId, requestingUserId, role);
            ctx.body = user;
        } catch (error: any) {
            ctx.status = error.status || 400;
            ctx.body = { error: error.message };
        }
    };

    getAllUsers = async (ctx: Context) => {
        try {
            const role = ctx.state.user.role;
            const users = await this.userService.getAllUsers(role);
            ctx.body = users;
        } catch (error: any) {
            ctx.status = error.status || 400;
            ctx.body = { error: error.message };
        }
    };

    toggleUserStatus = async (ctx: Context) => {
        try {
            const userId = parseInt(ctx.params.id, 10);
            const requestingUserId = ctx.state.user.userId;
            const role = ctx.state.user.role;

            const user = await this.userService.toggleUserStatus(userId, requestingUserId, role);
            ctx.body = user;
        } catch (error: any) {
            ctx.status = error.status || 400;
            ctx.body = { error: error.message };
        }
    };
}