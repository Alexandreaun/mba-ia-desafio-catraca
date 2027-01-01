import type { User } from "@/domain/user/user.entity";
import type { UserRepository } from "@/domain/user/user.repository";

export class UserInMemoryRepository implements UserRepository {
  private readonly users = new Map<string, User>();

  findById(id: string): Promise<User | null> {
    return Promise.resolve(this.users.get(id) ?? null);
  }

  findByEmail(email: string): Promise<User | null> {
    const normalized = email.toLowerCase();
    const found = [...this.users.values()].find((user) => user.email === normalized);
    return Promise.resolve(found ?? null);
  }

  save(user: User): Promise<void> {
    this.users.set(user.id, user);
    return Promise.resolve();
  }

  delete(id: string): Promise<void> {
    this.users.delete(id);
    return Promise.resolve();
  }
}
