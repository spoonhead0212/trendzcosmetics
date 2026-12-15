import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';
dotenv.config({ path: path.join(__dirname, '../../config.env') });

const CONNECTION_STRING = process.env.CONNECTION_STRING;
const CONNECTION_PASSWORD = process.env.CONNECTION_PASSWORD;

if (!CONNECTION_STRING) {
  console.error('❌ CONNECTION_STRING is not defined in environment variables');
  process.exit(1);
}

const CON_STR = CONNECTION_STRING.replace(
  '<CONNECTION_PASSWORD>',
  CONNECTION_PASSWORD || ''
);

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(CON_STR);
    console.log('MongoDB connected ✅');
  } catch (err: any) {
    console.error('DB connection FAILED 💥');
    console.error(err.message);
    process.exit(1);
  }
};