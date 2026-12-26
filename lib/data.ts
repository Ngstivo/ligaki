import {
  Account,
  Client,
  Databases,
  Query,
  ID,
  AppwriteException,
} from "node-appwrite";
import { createHash } from "node:crypto";
const e = process.env;
export const configured = !!(e.APPWRITE_ENDPOINT && e.APPWRITE_API_KEY);
export function client() {
  return new Client()
    .setEndpoint(e.APPWRITE_ENDPOINT!)
    .setProject("6b2fe5af0024f66e7930");
}
export function server() {
  return client().setKey(e.APPWRITE_API_KEY!);
}
export function account(session?: string) {
  return new Account(session ? client().setSession(session) : server());
}
export const hash = (s: string) =>
  createHash("sha256").update(s).digest("hex").slice(0, 36);
export const databaseId = "ligaki";
export const tables = [
  "wishlist",
  "reviews",
  "newsletter",
  "support",
  "fulfilment",
  "events",
  "audit",
  "campaigns",
  "loyalty",
  "preferences",
];
export async function record(
  collectionId: string,
  owner: string,
  payload: unknown,
  documentId: string = ID.unique(),
  replace = false,
) {
  const db = new Databases(server());
  const args = {
    databaseId,
    collectionId,
    documentId,
    data: { owner, payload: JSON.stringify(payload) },
  };
  try {
    return await db.createDocument(args);
  } catch (err) {
    if (!(err instanceof AppwriteException && err.code === 409)) throw err;
    if (replace) return db.updateDocument(args);
    return null;
  }
}
export async function list(collectionId: string, owner?: string) {
  return (
    await new Databases(server()).listDocuments({
      databaseId,
      collectionId,
      queries: [
        ...(owner ? [Query.equal("owner", owner)] : []),
        Query.orderDesc("$createdAt"),
        Query.limit(100),
      ],
    })
  ).documents.map((d) => ({
    id: d.$id,
    owner: String(d.owner),
    value: JSON.parse(d.payload),
  }));
}
export async function remove(collectionId: string, documentId: string) {
  await new Databases(server()).deleteDocument({
    databaseId,
    collectionId,
    documentId,
  });
}
