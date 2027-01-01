import { UserId } from "@/domain/user/user-id.vo";
import { Capacity } from "./capacity.vo";
import { EventCancelledError, EventAlreadyCancelledError, EventAlreadyPublishedError, EventNotPublishedError } from "./errors";
import { EventId } from "./event-id.vo";
import { EventName } from "./event-name.vo";
import { EventStatus, type EventStatusValue } from "./event-status.vo";
import { Price } from "./price.vo";
import { StartsAt } from "./starts-at.vo";
import { Venue } from "./venue.vo";

/** Fields the organizer types in the form, shared by create and edit. */
export type EventDetails = {
  name: string;
  startsAt: string;
  venue: string;
  capacity: number;
  priceCents: number;
};

type RestoreProps = {
  id: string;
  organizerId: string;
  name: string;
  venue: string;
  startsAt: Date;
  capacity: number;
  priceCents: number;
  status: EventStatusValue;
  publishedAt: Date | null;
  cancelledAt: Date | null;
  createdAt: Date;
};

type ValidDetails = { name: EventName; startsAt: StartsAt; venue: Venue; capacity: Capacity; price: Price };

export class Event {
  private constructor(
    private readonly _id: EventId,
    private readonly _organizerId: UserId,
    private _details: ValidDetails,
    private _status: EventStatus,
    private _publishedAt: Date | null,
    private _cancelledAt: Date | null,
    private readonly _createdAt: Date,
  ) {}

  static create(props: EventDetails & { organizerId: string }, now: Date): Event {
    const details = validate(props);
    details.startsAt.assertFuture(now);
    return new Event(EventId.generate(), UserId.from(props.organizerId), details, EventStatus.draft(), null, null, now);
  }

  static restore(props: RestoreProps): Event {
    const details: ValidDetails = {
      name: EventName.fromTrusted(props.name),
      startsAt: StartsAt.fromTrusted(props.startsAt),
      venue: Venue.fromTrusted(props.venue),
      capacity: Capacity.fromTrusted(props.capacity),
      price: Price.fromTrusted(props.priceCents),
    };
    return new Event(
      EventId.from(props.id),
      UserId.from(props.organizerId),
      details,
      EventStatus.create(props.status),
      props.publishedAt,
      props.cancelledAt,
      props.createdAt,
    );
  }

  /** A new price only applies to later purchases: tickets keep their own paid price. */
  edit(props: EventDetails, occupiedSeats: number, now: Date): void {
    this.assertNotCancelled();
    const details = validate(props);
    details.startsAt.assertFuture(now);
    details.capacity.assertCovers(occupiedSeats);
    this._details = details;
  }

  publish(now: Date): void {
    this.assertNotCancelled();
    if (this._status.isPublished) throw new EventAlreadyPublishedError(this.id);
    this._details.startsAt.assertFuture(now);
    this._status = EventStatus.published();
    this._publishedAt = now;
  }

  cancel(now: Date): void {
    if (this._status.isCancelled) throw new EventAlreadyCancelledError(this.id);
    if (this._status.isDraft) throw new EventNotPublishedError(this.id);
    this._status = EventStatus.cancelled();
    this._cancelledAt = now;
  }

  availableSeats(occupiedSeats: number): number {
    if (this._status.isCancelled) return 0;
    return Math.max(this.capacity - occupiedSeats, 0);
  }

  isOwnedBy(userId: string): boolean {
    return this._organizerId.value === userId;
  }

  get id(): string {
    return this._id.value;
  }

  get organizerId(): string {
    return this._organizerId.value;
  }

  get name(): string {
    return this._details.name.value;
  }

  get startsAt(): Date {
    return this._details.startsAt.value;
  }

  get venue(): string {
    return this._details.venue.value;
  }

  get capacity(): number {
    return this._details.capacity.value;
  }

  get priceCents(): number {
    return this._details.price.cents;
  }

  get status(): EventStatusValue {
    return this._status.value;
  }

  get publishedAt(): Date | null {
    return this._publishedAt;
  }

  get cancelledAt(): Date | null {
    return this._cancelledAt;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  toJSON(): never {
    throw new Error("Do not serialize Event directly. Use toEventOutput() in the use case DTO.");
  }

  private assertNotCancelled(): void {
    if (this._status.isCancelled) throw new EventCancelledError(this.id);
  }
}

function validate(props: EventDetails): ValidDetails {
  return {
    name: EventName.create(props.name),
    startsAt: StartsAt.create(props.startsAt),
    venue: Venue.create(props.venue),
    capacity: Capacity.create(props.capacity),
    price: Price.create(props.priceCents),
  };
}
