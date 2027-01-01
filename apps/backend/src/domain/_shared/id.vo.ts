import { randomUUID } from "node:crypto";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export abstract class Id {
  protected constructor(private readonly rawValue: string) {}

  static generateValue(): string {
    return randomUUID();
  }

  /** Postgres rejects non-UUID values on uuid columns, so callers check the format first. */
  static isUuid(value: string): boolean {
    return UUID.test(value);
  }

  equals(other: Id): boolean {
    return this.value === other.value;
  }

  get value(): string {
    return this.rawValue;
  }
}
