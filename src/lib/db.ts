import "server-only";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set. See .env.example.");

// Reuse one client across hot reloads, so development does not exhaust connections.
const globalForMongo = globalThis as { mongoClient?: MongoClient };

export const client = (globalForMongo.mongoClient ??= new MongoClient(uri, {
  serverSelectionTimeoutMS: 5000,
}));
export const db = client.db();
