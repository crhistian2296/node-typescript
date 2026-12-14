import { CustomError } from "../errors/custom.error";

interface UserentityOptions {
  id: string;
  _id: string;
  name: string;
  email: string;
  emailValidated: boolean;
  password: string;
  role: string[];
  img?: string;
}

export class UserEntity {
  constructor(
    public id: string,
    public name: string,
    public email: string,
    public emailValidated: boolean,
    public password: string,
    public role: string[],
    public img?: string,
  ) {}

  private static objUserIsValid(user: UserentityOptions): boolean {
    const { id, _id, name, email, emailValidated, password, role } = user;

    if (
      !id ||
      !_id ||
      !name ||
      !email ||
      emailValidated === undefined ||
      !password ||
      !role
    )
      return false;
    return true;
  }

  static fromData<T extends string | Record<string, any>>(data: T): UserEntity {
    let obj: Record<string, any>;

    // Si es string, parsear JSON
    if (typeof data === "string") {
      obj = data.length ? JSON.parse(data) : {};
    } else {
      // Si es objeto, usar directamente
      obj = data;
    }

    const { id, _id, name, email, emailValidated, password, role, img } = obj;

    if (!UserEntity.objUserIsValid(obj as UserentityOptions)) {
      console.log(obj);
      throw CustomError.badRequest(
        `Invalid user object: ${JSON.stringify(obj)}`,
      );
    }

    return new UserEntity(
      id || _id,
      name,
      email,
      emailValidated,
      password,
      role,
      img,
    );
  }
}
