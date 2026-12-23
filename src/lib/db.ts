import "server-only";
import { MongoClient } from "mongodb";

// The build loads this file but never connects, so only a running site needs the address.
const building = process.env.NEXT_PHASE === "phase-production-build";
const uri =
  process.env.MONGODB_URI || (building ? "mongodb://build.invalid" : undefined);
if (!uri) throw new Error("MONGODB_URI is not set. See .env.example.");

// Reuse one client across hot reloads, so development does not exhaust connections.
const globalForMongo = globalThis as { mongoClient?: MongoClient };

export const client = (globalForMongo.mongoClient ??= new MongoClient(uri, {
  serverSelectionTimeoutMS: 5000,
}));
export const db = client.db();
