import { BcryptAdapter, envs, JwtAdapter } from "../../config";
import { UserModel } from "../../data";
import { CustomError } from "../../domain";
import { LoginUserDto, RegisterUserDto } from "../../domain/dtos";
import { UserEntity } from "../../domain/entities/user.entity";
import { EmailService } from "./email.service";

export class AuthService {
  constructor(private readonly emailService: EmailService) {}

  public registerUser = async (dto: RegisterUserDto) => {
    const existUser = await UserModel.findOne({ email: dto.email });
    if (existUser) throw CustomError.badRequest("Email already exist");

    try {
      const user = new UserModel(dto);

      // Encrypt password (async operation)
      user.password = BcryptAdapter.hash(dto.password);

      await user.save();

      const { password: _password, ...userEntity } = UserEntity.fromData(user);
      const { id: userId, email: userEmail } = userEntity;

      // confirmation email
      await this.sendEmailValidationLink(userEmail);

      // JWT keep authenticated user
      const token = await JwtAdapter.generateToken({
        id: userId,
        email: userEmail,
      });
      return { token, user: userEntity };
    } catch (error) {
      if (error instanceof CustomError) throw error;
      throw CustomError.internalServer(`${error}`);
    }
  };

  public loginUser = async (dto: LoginUserDto) => {
    const userInDB = await UserModel.findOne({ email: dto.email });
    if (!userInDB || !userInDB.password)
      throw CustomError.badRequest("Users email does not exist");

    // Compare password (async operation)
    const isPasswordValid = BcryptAdapter.compare(
      dto.password,
      userInDB.password,
    );

    if (!isPasswordValid) throw CustomError.badRequest("Incorrect password");

    const { password: _password, ...userEntity } =
      UserEntity.fromData(userInDB);

    const { id: userId, email: userEmail } = userEntity;

    const token = await JwtAdapter.generateToken({
      id: userId,
      email: userEmail,
    });

    if (!token) throw CustomError.internalServer("Error while creating JWT");

    return {
      user: userEntity,
      token,
    };
  };

  public validateEmail = async (token: string) => {
    const payload = await JwtAdapter.validateToken(token);
    if (!payload) throw CustomError.unAuthorized("Invalid token");

    const { email } = payload as { email: string };
    if (!email) throw CustomError.internalServer("Email not in token");

    const user = await UserModel.findOne({ email });
    if (!user) throw CustomError.internalServer("Email not exist");

    user.emailValidated = true;
    await user.save();
    return true;
  };

  private sendEmailValidationLink = async (email: string) => {
    const token = await JwtAdapter.generateToken({ email });
    if (!token)
      throw CustomError.internalServer("Error generating email token");

    const link = `${envs.WEB_SERVICE_URL}/api/auth/validate-email/${token}`;
    const html = `
    <h1>Validate your email</h1>
    <p>Click on the follwing link to validate your email</p>
    <a href="${link}">Validate your email: ${email}</a>`;

    const options = {
      to: email,
      subject: "Validate your email",
      htmlBody: html,
    };

    const isSent = await this.emailService.sendEmail(options);
    if (!isSent) throw CustomError.internalServer("Error sending email");
    return true;
  };
}
