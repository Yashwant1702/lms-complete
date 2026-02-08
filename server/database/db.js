import mongoose from 'mongoose';

mongoose.set('strictQuery', false);

export const connectDb = async() => {
    try {
        const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/lms"
        await mongoose.connect(mongoUri, {
            dbName: 'lms',
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Database connection successful');
    } catch (error) {
        console.error('MongoDB connection error:', error);
        process.exit(1); // Terminate the application with an error code (1)
    }
};
