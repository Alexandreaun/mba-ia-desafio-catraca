import type { ActorRole } from "@/domain/access/actor.vo";
import { Email } from "./email.vo";
import { HashedPassword } from "./hashed-password.vo";
import { Name } from "./name.vo";
import { UserId } from "./user-id.vo";

export type UserRole = ActorRole;

type RestoreProps = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
};

export class User {
  private constructor(
    private readonly _id: UserId,
    private readonly _name: Name,
    private readonly _email: Email,
    private readonly _passwordHash: HashedPassword,
    private readonly _role: UserRole,
    private readonly _createdAt: Date,
  ) {}

  /** Self-registration always yields a participant account. */
  static create(props: { name: string; email: string; passwordHash: string }): User {
    return new User(
      UserId.generate(),
      Name.create(props.name),
      Email.create(props.email),
      HashedPassword.create(props.passwordHash),
      "PARTICIPANT",
      new Date(),
    );
  }

  static restore(props: RestoreProps): User {
    return new User(
      UserId.from(props.id),
      Name.fromTrusted(props.name),
      Email.fromTrusted(props.email),
      HashedPassword.fromTrusted(props.passwordHash),
      props.role,
      props.createdAt,
    );
  }

  get id(): string {
    return this._id.value;
  }

  get name(): string {
    return this._name.value;
  }

  get email(): string {
    return this._email.value;
  }

  get passwordHash(): string {
    return this._passwordHash.value;
  }

  get role(): UserRole {
    return this._role;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  toJSON(): never {
    throw new Error("Do not serialize User directly. Use toOutput() in the use case DTO.");
  }
}
