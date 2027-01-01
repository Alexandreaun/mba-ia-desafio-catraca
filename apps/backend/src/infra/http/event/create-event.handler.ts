import { z } from "zod";
import type { Handler } from "@/infra/http/handler";
import { requireActor } from "@/infra/http/middleware/require-actor";
import type { HttpRequest, HttpResponse } from "@/infra/http/types";
import type { EventDetails } from "@/domain/event/event.entity";
import type { CreateEventUseCase } from "@/usecase/event/create-event.usecase";

// Shape only; bounds (lengths, limits, future date) are domain rules.
export const eventBodySchema = z.object({
  name: z.string(),
  startsAt: z.string().datetime({ offset: true }),
  venue: z.string(),
  capacity: z.number().int(),
  priceCents: z.number().int(),
}) satisfies z.ZodType<EventDetails>;

export class CreateEventHandler implements Handler {
  constructor(private readonly createEvent: CreateEventUseCase) {}

  async handle(req: HttpRequest): Promise<HttpResponse> {
    const actor = requireActor(req);
    const output = await this.createEvent.execute({ actor, ...eventBodySchema.parse(req.body) });
    return { status: 201, body: output };
  }
}
