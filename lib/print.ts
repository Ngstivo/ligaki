export async function print(path: string, body?: unknown) {
  const token = process.env.PRINTIFY_TOKEN;
  if (!token) throw Error("Printify unavailable");
  const response = await fetch("https://api.printify.com/v1/" + path, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: "Bearer " + token,
      "User-Agent": "LIGAKI",
      "Content-Type": "application/json",
    },
    cache: "no-store",
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw Error("Printify request failed");
  return response.json();
}
export function supplier(path: string, body?: unknown) {
  return print("shops/" + process.env.PRINTIFY_SHOP_ID + "/" + path, body);
}
