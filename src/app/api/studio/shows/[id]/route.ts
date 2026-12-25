import { privateJson, requireAdminWrite } from "@/lib/admin";
import { sql } from "@/lib/db";
import { asBoolean, cleanText, optionalDate, optionalHttpsUrl } from "@/lib/validate";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(request: Request, context: RouteContext<"/api/studio/shows/[id]">) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!uuid.test(id)) return privateJson({ error: "Show not found." }, 404);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = cleanText(body?.title, 140);
  const venue = cleanText(body?.venue, 140);
  const city = cleanText(body?.city, 120);
  const showDate = optionalDate(body?.showDate);
  const ticketUrl = optionalHttpsUrl(body?.ticketUrl);
  if (!title || !venue || !city || !showDate) return privateJson({ error: "Add the show, venue, city, and date." }, 400);
  if (ticketUrl === null) return privateJson({ error: "Ticket links must start with https://." }, 400);
  const updated = await sql<{ id: string }>(
    `update shows set title = $2, venue = $3, city = $4, show_date = $5, ticket_url = $6, published = $7, is_sample = false
     where id = $1 returning id`,
    [id, title, venue, city, showDate, ticketUrl, asBoolean(body?.published, true)],
  );
  if (updated.length === 0) return privateJson({ error: "Show not found." }, 404);
  return privateJson({ id });
}

export async function DELETE(request: Request, context: RouteContext<"/api/studio/shows/[id]">) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  const { id } = await context.params;
  if (!uuid.test(id)) return privateJson({ error: "Show not found." }, 404);
  const deleted = await sql<{ id: string }>("delete from shows where id = $1 returning id", [id]);
  if (deleted.length === 0) return privateJson({ error: "Show not found." }, 404);
  return privateJson({ id });
}
