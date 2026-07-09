import express from 'express';
import dotenv from 'dotenv';
import { baseRouter } from './routes/base.routes.js';

dotenv.config(); // Necessário para utilização de variáveis presentes no .env

const app = express();

app.use(express.json());
app.use(baseRouter);

app.listen(Number(process.env.PORT)!, '0.0.0.0', () => {
    console.log(`Bitly rodando! Porta: ${process.env.PORT}`);
})
