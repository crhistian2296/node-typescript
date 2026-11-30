import { envs } from "../src/config/envs.js";
import { AppRoutes } from "../src/presentation/routes.js";
import { Server } from "../src/presentation/server.js";

export const testServer = new Server({
  port: envs.PORT,
  publicPath: envs.PUBLIC_PATH,
  routes: AppRoutes.routes,
});
