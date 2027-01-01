import { InvalidEventError } from "./errors";

export const EVENT_STATUSES = ["DRAFT", "PUBLISHED", "CANCELLED"] as const;
export type EventStatusValue = (typeof EVENT_STATUSES)[number];

export class EventStatus {
  private constructor(readonly value: EventStatusValue) {}

  static create(raw: string): EventStatus {
    const found = EVENT_STATUSES.find((status) => status === raw);
    if (!found) throw new InvalidEventError("status", raw, `one of ${EVENT_STATUSES.join(", ")}`);
    return new EventStatus(found);
  }

  static draft(): EventStatus {
    return new EventStatus("DRAFT");
  }

  static published(): EventStatus {
    return new EventStatus("PUBLISHED");
  }

  static cancelled(): EventStatus {
    return new EventStatus("CANCELLED");
  }

  get isDraft(): boolean {
    return this.value === "DRAFT";
  }

  get isPublished(): boolean {
    return this.value === "PUBLISHED";
  }

  get isCancelled(): boolean {
    return this.value === "CANCELLED";
  }

  equals(other: EventStatus): boolean {
    return this.value === other.value;
  }
}
