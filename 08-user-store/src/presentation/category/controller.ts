import { Request, Response } from "express";
import { CustomError } from "../../domain";
import { CreateCategoryDto } from "../../domain/dtos";
import { CategoryService } from "../services/category.service";

export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  private handleError = (error: unknown, res: Response) => {
    if (error instanceof CustomError)
      return res.status(error.statusCode).json({ error: error.message });

    return res.status(500).json({ error: "Internal server error" });
  };

  createCategory = async (req: Request, res: Response) => {
    const [error, createCategoryDto] = CreateCategoryDto.create(req.body);

    if (error || !createCategoryDto) return res.status(400).json({ error });

    try {
      const category = await this.categoryService.createCategory(
        createCategoryDto,
        req.body.user,
      );

      res.status(201).json(category);
    } catch (error) {
      this.handleError(error, res);
    }
  };

  getCategories = async (req: Request, res: Response) => {
    res.json("Get Categories");
  };
}
