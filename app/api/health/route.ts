import { configured } from "../../../lib/data";
import { ready } from "../../../lib/shop";
export function GET() {
  return Response.json({
    status: "running",
    configured: {
      commerce: ready,
      accounts: configured,
      supplier: !!process.env.PRINTIFY_TOKEN,
    },
  });
}
