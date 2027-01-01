import type { Handler } from "@/infra/http/handler";
import type { HttpRequest, HttpResponse } from "@/infra/http/types";
import type { PublishEventUseCase } from "@/usecase/event/publish-event.usecase";

export class PublishEventHandler implements Handler {
  constructor(private readonly publishEvent: PublishEventUseCase) {}

  async handle(req: HttpRequest): Promise<HttpResponse> {
    const output = await this.publishEvent.execute({ actor: req.user, eventId: req.params["eventId"] ?? "" });
    return { status: 200, body: output };
  }
}
