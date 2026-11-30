import { afterEach, describe, expect, test, vitest } from "vitest";
import { envs } from "../src/config/envs.js";
import { Server } from "../src/presentation/server.js";
vitest.mock("../src/presentation/server.js");

afterEach(() => {
  vitest.clearAllMocks();
});

describe("Testing app.ts", () => {
  test("should call server with arguments and start", async () => {
    await import("../src/app.js");
    expect(Server).toHaveBeenCalledOnce();
    expect(Server).toHaveBeenCalledWith({
      port: envs.PORT,
      publicPath: envs.PUBLIC_PATH,
      routes: expect.any(Function),
    });
    expect(Server.prototype.start).toHaveBeenCalledWith();
  });
});
