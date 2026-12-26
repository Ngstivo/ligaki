"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { account, list, record, remove } from "../lib/data";
import { z } from "zod";
export async function manage(form: FormData) {
  const session = (await cookies()).get("sid")?.value;
  if (!session) throw Error("Unauthorized");
  const u = await account(session).get();
  if (!u.emailVerification || !u.labels.includes("admin"))
    throw Error("Unauthorized");
  const id = z
    .string()
    .regex(/^[a-z0-9]{36}$/)
    .parse(form.get("id"));
  const action = z.enum(["approve", "reject"]).parse(form.get("action"));
  const review = (await list("reviews")).find((r) => r.id === id);
  if (!review) throw Error("Review missing");
  await record("audit", u.$id, { action, id });
  if (action === "approve")
    await record(
      "reviews",
      review.owner,
      { ...review.value, approved: true },
      id,
      true,
    );
  else await remove("reviews", id);
  redirect("/admin?view=reviews");
}
