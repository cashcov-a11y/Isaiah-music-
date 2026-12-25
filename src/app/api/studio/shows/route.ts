import { privateJson, requireAdminWrite } from "@/lib/admin";
import { ensureSeed } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { asBoolean, cleanText, optionalDate, optionalHttpsUrl } from "@/lib/validate";

export async function POST(request: Request) {
  const identity = await requireAdminWrite(request);
  if (identity instanceof Response) return identity;
  await ensureSeed();
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const title = cleanText(body?.title, 140);
  const venue = cleanText(body?.venue, 140);
  const city = cleanText(body?.city, 120);
  const showDate = optionalDate(body?.showDate);
  const ticketUrl = optionalHttpsUrl(body?.ticketUrl);
  if (!title || !venue || !city || !showDate) return privateJson({ error: "Add the show, venue, city, and date." }, 400);
  if (ticketUrl === null) return privateJson({ error: "Ticket links must start with https://." }, 400);
  const id = crypto.randomUUID();
  await sql(
    `insert into shows (id, title, venue, city, show_date, ticket_url, published, is_sample)
     values ($1, $2, $3, $4, $5, $6, $7, false)`,
    [id, title, venue, city, showDate, ticketUrl, asBoolean(body?.published, true)],
  );
  return privateJson({ id }, 201);
}
