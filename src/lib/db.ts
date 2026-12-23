import "server-only";
import { MongoClient } from "mongodb";

// Throwing here would leave pages blank, so a missing address fails on first use.
const uri = process.env.MONGODB_URI || "mongodb://mongodb-uri-not-set.invalid";
if (!process.env.MONGODB_URI) {
  console.error("MONGODB_URI is not set. See .env.example.");
}

// Reuse one client across hot reloads, so development does not exhaust connections.
const globalForMongo = globalThis as { mongoClient?: MongoClient };

function createClient() {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  // After a failed first connection the driver keeps the closed topology, and every
  // later query fails. Vercel can cause this by pausing a server while it connects.
  // Clearing the driver's internal field makes the next query connect again.
  client.on("topologyClosed", () => {
    (client as { topology?: unknown }).topology = undefined;
  });
  return client;
}

export const client = (globalForMongo.mongoClient ??= createClient());
export const db = client.db();
