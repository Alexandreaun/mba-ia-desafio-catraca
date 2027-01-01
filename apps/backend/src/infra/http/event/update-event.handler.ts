import type { Handler } from "@/infra/http/handler";
import { requireActor } from "@/infra/http/middleware/require-actor";
import type { HttpRequest, HttpResponse } from "@/infra/http/types";
import type { UpdateEventUseCase } from "@/usecase/event/update-event.usecase";
import { eventBodySchema } from "./create-event.handler";

export class UpdateEventHandler implements Handler {
  constructor(private readonly updateEvent: UpdateEventUseCase) {}

  async handle(req: HttpRequest): Promise<HttpResponse> {
    const actor = requireActor(req);
    const body = eventBodySchema.parse(req.body);
    const output = await this.updateEvent.execute({ actor, eventId: req.params["eventId"] ?? "", ...body });
    return { status: 200, body: output };
  }
}
