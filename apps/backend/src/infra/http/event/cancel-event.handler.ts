import type { Handler } from "@/infra/http/handler";
import type { HttpRequest, HttpResponse } from "@/infra/http/types";
import type { CancelEventUseCase } from "@/usecase/event/cancel-event.usecase";

export class CancelEventHandler implements Handler {
  constructor(private readonly cancelEvent: CancelEventUseCase) {}

  async handle(req: HttpRequest): Promise<HttpResponse> {
    const output = await this.cancelEvent.execute({ actor: req.user, eventId: req.params["eventId"] ?? "" });
    return { status: 200, body: output };
  }
}
