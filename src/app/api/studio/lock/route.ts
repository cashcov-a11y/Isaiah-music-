import { privateJson } from "@/lib/admin";
import { clearCookie, sameSiteWrite } from "@/lib/studio-gate";

export async function POST(request: Request) {
  if (!sameSiteWrite(request)) return privateJson({ error: "That request was refused." }, 403);
  const response = privateJson({ ok: true });
  response.headers.append("set-cookie", clearCookie(request));
  return response;
}
