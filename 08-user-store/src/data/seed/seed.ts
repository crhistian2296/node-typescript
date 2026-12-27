import { envs } from "../../config";
import { CategoryModel, ProductModel, UserModel } from "../mongo/models";
import { MongoDatabase } from "../mongo/mongo-database";
import { seedData } from "./data";

(async () => {
  await MongoDatabase.connect({
    dbName: envs.MONGO_DB_NAME,
    mongoUrl: envs.MONGO_URL,
  });

  await main();

  await MongoDatabase.disconnect();
})();

const randomBetween0AndX = (x: number) => Math.floor(Math.random() * x);

async function main() {
  // Limpiar DB
  await Promise.all([
    UserModel.deleteMany(),
    CategoryModel.deleteMany(),
    ProductModel.deleteMany(),
  ]);

  // Usuarios
  const users = await UserModel.insertMany(seedData.users);
  // Categorias
  const categories = await CategoryModel.insertMany(
    seedData.categories.map((category) => ({
      ...category,
      user: users[0]._id,
    })),
  );
  // Productos
  const products = await ProductModel.insertMany(
    seedData.products.map((product) => ({
      ...product,
      user: users[randomBetween0AndX(seedData.users.length - 1)]._id,
      category:
        categories[randomBetween0AndX(seedData.categories.length - 1)]._id,
    })),
  );

  console.log("SEEDED");
}
