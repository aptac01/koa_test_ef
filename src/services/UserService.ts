import { AppDataSource } from '../db/dataSource';
import { User } from '../models/User';
import { RegisterUserData } from '../types/userTypes';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export class UserService {
    private repository = AppDataSource.getRepository(User);

    async register(userData: RegisterUserData): Promise<User> {
        const { email, password, fullName, birthDate } = userData;

        const existingUser = await this.repository.findOne({ where: { email } });
        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = this.repository.create({
            email,
            password: hashedPassword,
            fullName,
            birthDate,
            role: userData.role || 'user',
            isActive: true
        });

        return await this.repository.save(user);
    }

    async login(email: string, password: string): Promise<{ user: User; token: string }> {
        const user = await this.repository.findOne({ where: { email } });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            throw new Error('Invalid credentials');
        }

        const token = jwt.sign(
            { userId: user.id, role: user.role },
            process.env.JWT_SECRET!,
            { expiresIn: '10m' }
        );

        return { user, token };
    }

    async getUserById(userId: number, requestingUserId: number, role: string): Promise<User> {
        if (role !== 'admin' && userId !== requestingUserId) {
            throw new Error('Access denied');
        }

        const user = await this.repository.findOne({ where: { id: userId } });
        if (!user) throw new Error('User not found');
        return user;
    }

    async getAllUsers(role: string): Promise<User[]> {
        if (role !== 'admin') {
            throw new Error('Access denied');
        }
        return await this.repository.find();
    }

    async toggleUserStatus(
        userId: number,
        requestingUserId: number,
        role: string
    ): Promise<User> {
        if (role !== 'admin' && userId !== requestingUserId) {
            throw new Error('Access denied');
        }

        const user = await this.repository.findOne({ where: { id: userId } });
        if (!user) throw new Error('User not found');

        user.isActive = !user.isActive;
        return await this.repository.save(user);
    }
}