import type { Handler } from "@/infra/http/handler";
import type { HttpRequest, HttpResponse } from "@/infra/http/types";
import type { GetOrganizerEventUseCase } from "@/usecase/event/get-organizer-event.usecase";

export class GetOrganizerEventHandler implements Handler {
  constructor(private readonly getOrganizerEvent: GetOrganizerEventUseCase) {}

  async handle(req: HttpRequest): Promise<HttpResponse> {
    const output = await this.getOrganizerEvent.execute({ actor: req.user, eventId: req.params["eventId"] ?? "" });
    return { status: 200, body: output };
  }
}
