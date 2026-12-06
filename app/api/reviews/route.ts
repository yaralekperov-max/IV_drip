import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/modules/auth/session";

/**
 * Приём оценки визита.
 *
 * Отзыв — операционные данные (не медданные): оценка работы бригады, а не состояние здоровья.
 * TODO (после провижининга БД): сохранять в таблицу visit_reviews и отражать в карточке
 * медсестры в админке.
 */
const schema = z.object({
  visitId: z.string().min(1).max(64),
  rating: z.number().int().min(1).max(5),
  text: z.string().max(500).optional(),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "validation" }, { status: 422 });
  }

  console.info("[review] оценка визита:", {
    visitId: parsed.data.visitId,
    rating: parsed.data.rating,
    hasText: Boolean(parsed.data.text),
  });

  return NextResponse.json({ ok: true });
}
