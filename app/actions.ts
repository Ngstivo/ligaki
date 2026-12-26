"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ID } from "node-appwrite";
import { z } from "zod";
import { account, record, hash, remove, configured } from "../lib/data";
import { change, ready } from "../lib/shop";
const options = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 86400 * 14,
};
export async function market(f: FormData) {
  const jar = await cookies();
  if (jar.has("cart")) redirect("/bag?status=market");
  jar.set(
    "country",
    z.enum(["DE", "PL", "US"]).parse(f.get("country")),
    options,
  );
  redirect("/all");
}
export async function submit(f: FormData) {
  const get = (k: string) => String(f.get(k) ?? "").trim();
  const op = get("op"),
    jar = await cookies(),
    sid = jar.get("sid")?.value;
  let path = "/account";
  try {
    if (op === "bag" && ready) {
      const variant = get("variant"),
        id = jar.get("cart")?.value;
      if (!variant && !id) throw Error();
      const result = await change(
        id,
        variant,
        get("line"),
        z.coerce
          .number()
          .int()
          .min(variant ? 1 : 0)
          .max(99)
          .parse(get("quantity") || 1),
        jar.get("country")?.value || "DE",
        get("code"),
      );
      if (result.totalQuantity) {
        jar.set("cart", result.id, options);
        jar.set("count", String(result.totalQuantity), options);
      } else {
        jar.delete("cart");
        jar.delete("count");
      }
      path = "/bag";
    } else if (op === "clear") {
      jar.delete("cart");
      jar.delete("count");
      path = "/bag";
    } else if (configured) {
      if (["login", "register", "newsletter", "contact"].includes(op)) {
        const email = z
          .string()
          .email()
          .max(254)
          .parse(get("email"))
          .toLowerCase();
        if (op === "newsletter" || op === "contact") {
          const message =
            op === "contact"
              ? z.string().min(5).max(2000).parse(get("message"))
              : undefined;
          await record(
            message ? "support" : "newsletter",
            hash(email),
            { email, message, consent: !message },
            message ? ID.unique() : hash(email),
          );
          path = "/" + op + "?status=saved";
        } else {
          const password = z.string().min(8).max(256).parse(f.get("password"));
          if (op === "register")
            await account().create({
              userId: ID.unique(),
              email,
              password,
              name: get("name"),
            });
          const session = await account().createEmailPasswordSession({
            email,
            password,
          });
          if (!session.secret) throw Error();
          jar.set("sid", session.secret, options);
        }
      } else if (sid) {
        const auth = account(sid),
          u = await auth.get();
        if (op === "logout") {
          jar.delete("sid");
          await auth.deleteSession({ sessionId: "current" });
        }
        if (op === "profile") await auth.updateName({ name: get("name") });
        if (op === "save" || op === "remove" || op === "review") {
          const handle = z
            .string()
            .regex(/^[a-z0-9-]{1,120}$/)
            .parse(get("handle"));
          const key = hash(u.$id + ":" + handle);
          if (op === "review") {
            await record(
              "reviews",
              handle,
              {
                author: u.$id,
                text: z.string().min(3).max(1000).parse(get("message")),
                rating: z.coerce
                  .number()
                  .int()
                  .min(1)
                  .max(5)
                  .parse(get("rating")),
                approved: false,
              },
              key,
              true,
            );
            path = "/product/" + handle + "?status=pending";
          } else {
            if (op === "save") await record("wishlist", u.$id, { handle }, key);
            else await remove("wishlist", key);
            path = "/wishlist";
          }
        }
      } else path = "/login";
    } else path = "/account";
  } catch {
    path =
      "/" +
      (["bag", "register", "newsletter", "contact"].includes(op)
        ? op
        : "account") +
      "?status=error";
  }
  redirect(path);
}
