export interface RegisterUserData {
    fullName: string;
    birthDate: string | Date;
    email: string;
    password: string;
    role?: 'admin' | 'user';
}

export interface LoginData {
    email: string;
    password: string;
}
