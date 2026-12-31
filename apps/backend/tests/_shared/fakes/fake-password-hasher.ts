import type { PasswordHasherGateway } from "@/domain/user/password-hasher.gateway";

/** Deterministic, reversible "hash" so tests stay fast and readable. */
export class FakePasswordHasher implements PasswordHasherGateway {
  hash(plain: string): Promise<string> {
    return Promise.resolve(`hashed:${plain}`);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return Promise.resolve(hash === `hashed:${plain}`);
  }
}
