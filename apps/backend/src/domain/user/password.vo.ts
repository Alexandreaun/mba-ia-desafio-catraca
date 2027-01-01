import { InvalidPasswordError } from "./errors";

const MIN = 8;
// bcrypt ignores everything past 72 bytes, so longer passwords are rejected.
const MAX = 72;

/** Plain-text password, validated before hashing. Never persisted. */
export class Password {
  private constructor(readonly value: string) {}

  static create(raw: string): Password {
    if (raw.length < MIN || raw.length > MAX) throw new InvalidPasswordError(raw.length);
    return new Password(raw);
  }

  equals(other: Password): boolean {
    return this.value === other.value;
  }
}
