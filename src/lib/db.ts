import "server-only";
import { MongoClient } from "mongodb";

// Throwing here would leave pages blank, so a missing address fails on first use.
const uri = process.env.MONGODB_URI || "mongodb://mongodb-uri-not-set.invalid";
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not set. See .env.example.");
}

// Reuse one client across hot reloads, so development does not exhaust connections.
const globalForMongo = globalThis as { mongoClient?: MongoClient };

export const client = (globalForMongo.mongoClient ??= new MongoClient(uri, {
  serverSelectionTimeoutMS: 5000,
}));
export const db = client.db();
