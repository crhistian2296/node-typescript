import { Validators } from "../../../config";

export class CreateProductDto {
  private constructor(
    public readonly name: string,
    public readonly price: string,
    public readonly available: boolean,
    public readonly description: string, // ID
    public readonly user: string, // ID
    public readonly category: string, // ID
  ) {}

  static create(props: Record<string, any>): [string?, CreateProductDto?] {
    const { name, price, available, description, user, category } = props;

    if (!name) return ["Missing name"];
    if (!user) return ["Missing user"];
    if (!Validators.isMongoID(user)) return ["Invalid User ID"];
    if (!category) return ["Missing category"];
    if (!Validators.isMongoID(category)) return ["Invalid Category ID"];

    return [
      undefined,
      new CreateProductDto(
        name,
        price,
        Boolean(available),
        description,
        user,
        category,
      ),
    ];
  }
}
