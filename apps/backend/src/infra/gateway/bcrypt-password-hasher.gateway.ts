import bcrypt from "bcryptjs";
import type { PasswordHasherGateway } from "@/domain/user/password-hasher.gateway";

const COST = 10;

export class BcryptPasswordHasherGateway implements PasswordHasherGateway {
  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, COST);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
