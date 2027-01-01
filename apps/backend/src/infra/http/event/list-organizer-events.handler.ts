import type { Handler } from "@/infra/http/handler";
import type { HttpRequest, HttpResponse } from "@/infra/http/types";
import type { ListOrganizerEventsUseCase } from "@/usecase/event/list-organizer-events.usecase";

export class ListOrganizerEventsHandler implements Handler {
  constructor(private readonly listOrganizerEvents: ListOrganizerEventsUseCase) {}

  async handle(req: HttpRequest): Promise<HttpResponse> {
    const output = await this.listOrganizerEvents.execute({ actor: req.user });
    return { status: 200, body: output };
  }
}
