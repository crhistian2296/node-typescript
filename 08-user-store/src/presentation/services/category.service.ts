import { CategoryModel } from "../../data";
import { CustomError, UserEntity } from "../../domain";
import { CreateCategoryDto, PaginationDto } from "../../domain/dtos";

export class CategoryService {
  constructor() {}

  async createCategory(createCategoryDto: CreateCategoryDto, user: UserEntity) {
    const categoryExist = await CategoryModel.findOne({
      name: createCategoryDto.name,
    });
    if (categoryExist) throw CustomError.badRequest("Category already exist");

    try {
      const category = new CategoryModel({
        ...createCategoryDto,
        user: user.id,
      });

      await category.save();

      const { id, name, available } = category;

      return {
        id,
        name,
        available,
      };
    } catch (error) {
      throw CustomError.internalServer(`${error}`);
    }
  }

  async getCategories(paginationDto: PaginationDto) {
    const { page, limit } = paginationDto;

    try {
      // let categoriesRaw = await CategoryModel.find()
      //   .skip((page - 1) * limit)
      //   .limit(limit);
      // const total = await CategoryModel.countDocuments();

      const [categoriesRaw, total] = await Promise.all([
        await CategoryModel.find()
          .skip((page - 1) * limit)
          .limit(limit),
        await CategoryModel.countDocuments(),
      ]);

      const categories = categoriesRaw.map(({ _id, name, available }) => ({
        id: _id,
        name: name,
        available: available,
      }));
      // console.log(categoriesParsed);
      return {
        total,
        page,
        limit,
        next:
          page < total / limit &&
          `/api/categories?page=${page + 1}&limit=${limit}`,
        prev: page > 1 && `/api/categories?page=${page - 1}&limit=${limit}`,
        categories,
      };
    } catch (error) {
      throw CustomError.internalServer();
    }
  }
}
