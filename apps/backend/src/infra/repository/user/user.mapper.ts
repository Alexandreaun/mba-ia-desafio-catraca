import type { User as UserRow } from "@prisma/client";
import { User } from "@/domain/user/user.entity";

export class UserMapper {
  static toDomain(row: UserRow): User {
    return User.restore({
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      role: row.role,
      createdAt: row.createdAt,
    });
  }

  static toPersistence(user: User): UserRow {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      passwordHash: user.passwordHash,
      role: user.role,
      createdAt: user.createdAt,
    };
  }
}
