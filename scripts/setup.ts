import {
  Databases,
  AppwriteException,
  DatabasesIndexType,
} from "node-appwrite";
import { databaseId, server, tables } from "../lib/data";
async function create(fn: () => Promise<unknown>) {
  try {
    await fn();
  } catch (err) {
    if (!(err instanceof AppwriteException && err.code === 409)) throw err;
  }
}
async function setup() {
  const db = new Databases(server());
  await create(() => db.create({ databaseId, name: "LIGAKI" }));
  for (const collectionId of tables) {
    const args = { databaseId, collectionId };
    await create(() =>
      db.createCollection({
        ...args,
        name: collectionId,
        permissions: [],
        documentSecurity: false,
      }),
    );
    for (const key of ["owner", "payload"])
      await create(() =>
        db.createStringAttribute({
          ...args,
          key,
          size: key === "owner" ? 128 : 16000,
          required: true,
        }),
      );
    for (let i = 0; i < 60; i++) {
      if (
        (await db.getAttribute({ ...args, key: "owner" })).status ===
        "available"
      )
        break;
      await new Promise((r) => setTimeout(r, 1000));
    }
    await create(() =>
      db.createIndex({
        ...args,
        key: "byOwner",
        type: DatabasesIndexType.Key,
        attributes: ["owner"],
      }),
    );
    console.log(collectionId);
  }
}
setup();
