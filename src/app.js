import express from 'express';
import cors from 'cors'
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import userRouter from './routes/user.routes.js';
import postRouter from './routes/post.routes.js';
import { errorhandler } from './middlewares/error.middleware.js';

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use(cookieParser())
app.use(morgan('dev'))

app.use('/api/v1/users', userRouter)
app.use('/api/v1/posts', postRouter)

app.use(errorhandler);

export { app }