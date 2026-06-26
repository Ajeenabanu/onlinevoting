import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`[ SOVEREIGN_DB ]: Connection established with node ${conn.connection.host}`);
    } catch (error) {
        console.error(`[ DB_ERROR ]: Identity sync failed: ${error.message}`);
        process.exit(1);
    }
};
export default connectDB;
