//Sets up the Express app (middlewares, routers), exports the app instance.
import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import { errorHandler } from './middlewares/errorHandler';

//costum routes
import guestEntryRoutes from './routes/guestEntryRoutes'
import userRoutes from './routes/userRoutes';
import guestBookRoutes from './routes/guestBookRoutes';
import cors from 'cors'


const app = express();



//Application-level Middleware 
app.use(express.json());




// Routes

//accept API calls from this frontend
app.use(cors({
  origin: 'http://localhost:5173', // frontend dev server
  credentials: true
}))

app.use('/uploads', express.static('uploads'))
app.use('/defaultIMG', express.static('defaultIMG')) // serve images

app.use('/api/guestbook', guestBookRoutes)
app.use('/api/guest-entries', guestEntryRoutes)  // entry management
app.use('/api/user', userRoutes)  // user management 


app.get('/debug/alive', (req, res) => {
    res.send('✅ App is alive and responding');
  });


// Global error handler (should be after routes)
app.use(errorHandler);
export default app;

