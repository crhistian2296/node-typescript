import { ProductModel } from "../../data";
import { CustomError } from "../../domain";
import { CreateProductDto, PaginationDto } from "../../domain/dtos";

export class ProductService {
  constructor() {}

  async createProduct(createProductDto: CreateProductDto) {
    const productExist = await ProductModel.findOne({
      name: createProductDto.name,
    });
    if (productExist) throw CustomError.badRequest("Product already exist");

    try {
      const product = new ProductModel({
        ...createProductDto,
      });

      await product.save();

      return product;
    } catch (error) {
      throw CustomError.internalServer(`${error}`);
    }
  }

  async getProducts(paginationDto: PaginationDto) {
    const { page, limit } = paginationDto;

    try {
      const [products, total] = await Promise.all([
        await ProductModel.find()
          .skip((page - 1) * limit)
          .limit(limit)
          .populate("user")
          .populate("category"),
        await ProductModel.countDocuments(),
      ]);

      return {
        total,
        page,
        limit,
        next:
          page < total / limit &&
          `/api/products?page=${page + 1}&limit=${limit}`,
        prev: page > 1 && `/api/products?page=${page - 1}&limit=${limit}`,
        products,
      };
    } catch (error) {
      throw CustomError.internalServer();
    }
  }
}
