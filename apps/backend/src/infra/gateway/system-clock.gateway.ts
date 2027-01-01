import type { ClockGateway } from "@/domain/event/clock.gateway";

export class SystemClockGateway implements ClockGateway {
  now(): Date {
    return new Date();
  }
}
