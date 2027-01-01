import { InvalidRequestError } from "@/domain/_shared/errors";

export class HashedPassword {
  private constructor(readonly value: string) {}

  static create(hash: string): HashedPassword {
    if (hash.length === 0) throw new InvalidRequestError('Invalid password hash: "". Expected a non-empty hash');
    return new HashedPassword(hash);
  }

  /** Skips validation. Only for rehydration from a trusted source (DB). */
  static fromTrusted(hash: string): HashedPassword {
    return new HashedPassword(hash);
  }

  equals(other: HashedPassword): boolean {
    return this.value === other.value;
  }
}
