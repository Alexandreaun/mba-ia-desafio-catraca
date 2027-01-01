import { Id } from "@/domain/_shared/id.vo";

export const TICKET_STATUSES = ["PENDING", "CONFIRMED", "DECLINED", "CANCELLED", "REFUNDED"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

/** Who bought it: a participant account (storefront) or a bare e-mail (partner API). */
export type TicketBuyer = { participantId: string; buyerEmail: null } | { participantId: null; buyerEmail: string };

type TicketProps = {
  id: string;
  eventId: string;
  code: string;
  status: TicketStatus;
  pricePaidCents: number;
  buyer: TicketBuyer;
  checkedIn: boolean;
};

export class Ticket {
  private constructor(private readonly props: TicketProps) {}

  /** Purchases start pending until the payment gateway answers. */
  static create(input: { eventId: string; code: string; pricePaidCents: number; buyer: TicketBuyer }): Ticket {
    return new Ticket({ ...input, id: Id.generateValue(), status: "PENDING", checkedIn: false });
  }

  static restore(props: TicketProps): Ticket {
    return new Ticket({ ...props });
  }

  /** Only a pending ticket reacts to the gateway, so late answers after a cancellation are ignored. */
  settle(approved: boolean): boolean {
    if (this.props.status !== "PENDING") return false;
    this.props.status = approved ? "CONFIRMED" : "DECLINED";
    return true;
  }

  /** Cascade of an event cancellation: confirmed are refunded, pending are cancelled. */
  cancelWithEvent(): TicketStatus | null {
    if (this.props.status === "CONFIRMED") this.props.status = "REFUNDED";
    else if (this.props.status === "PENDING") this.props.status = "CANCELLED";
    else return null;
    return this.props.status;
  }

  get isOccupying(): boolean {
    return this.props.status === "PENDING" || this.props.status === "CONFIRMED";
  }

  get id(): string {
    return this.props.id;
  }

  get eventId(): string {
    return this.props.eventId;
  }

  get code(): string {
    return this.props.code;
  }

  get status(): TicketStatus {
    return this.props.status;
  }

  get pricePaidCents(): number {
    return this.props.pricePaidCents;
  }

  get buyer(): TicketBuyer {
    return this.props.buyer;
  }

  get checkedIn(): boolean {
    return this.props.checkedIn;
  }

  toJSON(): never {
    throw new Error("Do not serialize Ticket directly. Map it to an output DTO.");
  }
}
