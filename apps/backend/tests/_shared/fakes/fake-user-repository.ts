import type { User } from "@/domain/user/user.entity";
import type { UserRepository } from "@/domain/user/user.repository";

/** Use case specs may not import infra/, so they get their own named fake. */
export class FakeUserRepository implements UserRepository {
  private readonly users: User[] = [];

  findById(id: string): Promise<User | null> {
    return Promise.resolve(this.users.find((user) => user.id === id) ?? null);
  }

  findByEmail(email: string): Promise<User | null> {
    return Promise.resolve(this.users.find((user) => user.email === email.toLowerCase()) ?? null);
  }

  async save(user: User): Promise<void> {
    await this.delete(user.id);
    this.users.push(user);
  }

  delete(id: string): Promise<void> {
    const index = this.users.findIndex((user) => user.id === id);
    if (index >= 0) this.users.splice(index, 1);
    return Promise.resolve();
  }
}
