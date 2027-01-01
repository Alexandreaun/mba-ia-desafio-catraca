import type { ClockGateway } from "@/domain/event/clock.gateway";

export class FakeClock implements ClockGateway {
  constructor(private current: Date = new Date("2027-01-01T12:00:00.000Z")) {}

  now(): Date {
    return new Date(this.current);
  }

  set(date: Date): void {
    this.current = date;
  }
}
