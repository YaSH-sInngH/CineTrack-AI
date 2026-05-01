import app from "./app"
import dotenv from 'dotenv';
dotenv.config();

const PORT = process.env.PORT;

app.listen(PORT, ()=> {
    console.log(`Server is running on PORT: ${PORT} `);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log(`Environment: ${process.env.NODE_ENV}`);    
})