import jwt from "jsonwebtoken";
import { envs } from "./envs";

const JWT_SEED = envs.JWT_SEED;

export class JwtAdapter {
  // DI?

  static async generateToken(
    payload: Record<string, string>,
    duration: number = 7200,
  ): Promise<string | null> {
    try {
      const token = await jwt.sign(payload, JWT_SEED, {
        expiresIn: duration,
      });
      if (!token) throw new Error("Error generating token");
      return token;
    } catch (err) {
      return null;
    }
  }

  static async validateToken<T>(token: string): Promise<T | null> {
    try {
      const verified = await jwt.verify(token, JWT_SEED);
      if (!verified) throw new Error("Error verifiying token");

      return verified as T;
    } catch (error) {
      return null;
    }
  }
}
