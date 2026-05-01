import express, {Application} from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import listEndpoints from 'express-list-endpoints';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import mediaRoutes from './routes/media.route';
import chatRoutes from './routes/chat.routes'
dotenv.config();

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', (req, res)=>{
    res.json({
        status: 'OK',
        message: 'CineTrack AI backend is running',
        timestamp: new Date().toISOString()
    })
})

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/chat', chatRoutes);

// Route listing (dev only)
if (process.env.NODE_ENV !== 'production') {
  app.get('/api/routes', (req, res) => {
    const prefixed = (base: string, routes: ReturnType<typeof listEndpoints>) =>
      routes.map(route => ({
        ...route,
        path: `${base}${route.path}`
      }));

    res.json({
      success: true,  
      routes: [
        { path: '/health', methods: ['GET'] },
        ...prefixed('/api/auth', listEndpoints(authRoutes)),
        ...prefixed('/api/user', listEndpoints(userRoutes)),
        ...prefixed('/api/media', listEndpoints(mediaRoutes)),
        ...prefixed('/api/chat', listEndpoints(chatRoutes)),
      ]
    });
  }); 
}

app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    error: 'Route not found' 
  });
});

export default app;
