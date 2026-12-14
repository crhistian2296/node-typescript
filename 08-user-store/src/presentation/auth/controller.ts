import { Request, Response } from "express";
import { CustomError, RegisterUserDto } from "../../domain";
import { LoginUserDto } from "../../domain/dtos";
import { AuthService } from "../services/auth.service";

export class AuthController {
  constructor(public readonly authService: AuthService) {}

  private handleError = (error: unknown, res: Response) => {
    if (error instanceof CustomError)
      return res.status(error.statusCode).json({ error: error.message });

    return res.status(500).json({ error: "Internal server error" });
  };

  public registerUser = async (req: Request, res: Response) => {
    req.params;
    const [error, registerDto] = RegisterUserDto.create(req.body);

    if (error || !registerDto) return res.status(400).json({ error });

    try {
      const resp = await this.authService.registerUser(registerDto);
      return await res.json(resp);
    } catch (error) {
      this.handleError(error, res);
    }
  };

  loginUser = async (req: Request, res: Response) => {
    const [error, loginDto] = LoginUserDto.create(req.body);

    if (error || !loginDto) return res.status(400).json({ error });

    try {
      const resp = await this.authService.loginUser(loginDto);
      return res.json(resp);
    } catch (error) {
      this.handleError(error, res);
    }
  };

  validateEmail = async (req: Request, res: Response) => {
    const { token } = req.params;

    try {
      await this.authService.validateEmail(token);
      res.json("Email was validated properly");
    } catch (error) {
      this.handleError(error, res);
    }
  };
}
