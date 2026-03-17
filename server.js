import 'dotenv/config';
import restify from 'restify';
import mongoose from 'mongoose';
//import cors from 'cors'; // Використовуємо стандартний пакет
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const logFilePath = join(__dirname, 'errors.log');

// Створюємо сервер з вимкненим HTTP/2, щоб уникнути проблем із spdy/http-deceiver
const server = restify.createServer({
    handleHttp2: false 
});

// --- Налаштування CORS ---

server.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    
    if (req.method === 'OPTIONS') {
        return res.send(204);
    }
    next();
});

// Стандартні плагіни Restify
server.use(restify.plugins.bodyParser());
server.use(restify.plugins.queryParser());

// Обробка OPTIONS запитів (необхідно для CORS preflight)
server.opts('*', (req, res, next) => {
    res.send(204);
    return next();
});

// Глобальний логер помилок
server.on('restifyError', (req, res, err, next) => {
    const logMessage = `[${new Date().toISOString()}] ${err.name}: ${err.message}\n`;
    fs.appendFile(logFilePath, logMessage, (fsErr) => {
        if (fsErr) console.error('Failed to write to log file:', fsErr);
    });
    console.error('Error:', err);
    err.toJSON = function () { return { message: err.message }; };
    next();
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI)
    .then(() => console.log('✅ MongoDB підключено'))
    .catch(err => {
        console.error('❌ Помилка підключення до MongoDB:', err.message);
        process.exit(1);
    });

// Імпорт маршрутів
import userRoutes from './routes/users.js';
userRoutes(server);

server.listen(PORT, () => console.log(`🚀 Сервер запущено: http://localhost:${PORT}`));