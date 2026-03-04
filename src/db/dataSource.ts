import {DataSource} from "typeorm";
import dotenv from 'dotenv';

dotenv.config();

let host: string;
let port: number;
let entityPath: string;

if (process.env.INDOCKER == 'true') {
    host = process.env.DB_HOST || '';
    port = parseInt(process.env.DB_PORT || '');
    entityPath = __dirname + '/../../dist/models/**/*.js'
} else {
    host = 'localhost';
    port = 33060;
    entityPath = __dirname + '/../models/**/*.ts';
}

const username = process.env.DB_USERNAME;
const password = process.env.DB_PASSWORD;
const database = process.env.DB_NAME;

// console.log('DB_HOST:', host);
// console.log('DB_PORT:', port);
// console.log('DB_USERNAME:', username);
// console.log('DB_PASSWORD:', password);
// console.log('DB_NAME:', database);


export const AppDataSource = new DataSource({
    type: 'mysql',
    host: host,
    port: port,
    username: username,
    password: password,
    database: database,
    entities: [entityPath],
    synchronize: true, // Для разработки
    logging: true
});