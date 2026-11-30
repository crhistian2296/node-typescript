import request from "supertest";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import { prisma } from "../../../src/data/postgres";
import { TodoOptions } from "../../../src/domain";
import { testServer } from "../../test-server";

describe("Testing todos/route.ts", () => {
  beforeAll(async () => {
    await testServer.start();
    await prisma.todo.deleteMany();
  });
  beforeEach(async () => {
    await prisma.todo.deleteMany();
  });

  afterAll(() => {
    testServer.close();
  });

  const todo1: Pick<TodoOptions, "text"> = { text: "hola mundo 1" };
  const todo2: Omit<TodoOptions, "id"> = {
    text: "hola mundo 2",
    completedAt: new Date("2026-11-11"),
  };
  let dbTodos: TodoOptions[];

  test("should return TODOs api/todos", async () => {
    await prisma.todo.createMany({
      data: [todo1, todo2],
    });

    const { body } = await request(testServer.app)
      .get("/api/todos")
      .expect(200);
    dbTodos = body;

    expect(body).toBeInstanceOf(Array);
    expect(body.length).toBe(2);
    expect(body.at(0).text).toBe(todo1.text);
    expect(body.at(0).completedAt).toBeNull();
    expect(body.at(1).text).toBe(todo2.text);
    expect(body.at(1).completedAt).toBe("2026-11-11T00:00:00.000Z");
    // console.log(body);
  });

  test("should return a TODO api/todos/:id", async () => {
    const todo = await prisma.todo.create({
      data: todo1,
    });
    const { body } = await request(testServer.app)
      .get(`/api/todos/${todo.id}`)
      .expect(200);

    const { id, text, completedAt } = todo;

    expect(body).toEqual({
      id,
      text,
      completedAt,
    });
  });

  test("should return a 404 NotFound api/todos/:id", async () => {
    const todoId = 999999;
    const { body } = await request(testServer.app)
      .get(`/api/todos/${todoId}`)
      .expect(404);

    expect(body.error).toBe(`Todo with id ${todoId} not found`);
  });

  test("should return the created TODO api/todos POST", async () => {
    const { body } = await request(testServer.app)
      .post(`/api/todos`)
      .send(todo1)
      .expect(201);

    expect(body).toEqual({
      id: expect.any(Number),
      text: todo1.text,
      completedAt: null,
    });
  });

  test("should return an error if text is empty api/todos POST", async () => {
    const { body } = await request(testServer.app)
      .post(`/api/todos`)
      .send({ text: "" })
      .expect(400);

    expect(body).toEqual({
      error: 'Invalid input: "text" is required and must be a string',
    });
  });

  test("should return the updated TODO api/todos/:id PUT", async () => {
    const todo = await prisma.todo.create({
      data: todo1,
    });

    const updatedDate = new Date().toISOString();

    const updatedTodo = {
      text: "Updated Todo",
      completedAt: updatedDate,
    };

    const { body } = await request(testServer.app)
      .put(`/api/todos/${todo.id}`)
      .send(updatedTodo)
      .expect(200);

    expect(body).toEqual({
      id: expect.any(Number),
      text: updatedTodo.text,
      completedAt: updatedDate,
    });
  });

  test("should return 404 when updating a non-existent TODO api/todos/:id PUT", async () => {
    const { body } = await request(testServer.app)
      .put(`/api/todos/9999`)
      .send({ text: "Updated Todo", completedAt: new Date() })
      .expect(404);

    expect(body).toEqual({ error: "Todo with id 9999 not found" });
  });

  test("should delete a TODO api/todos/:id DELETE", () => async () => {
    const todo = await prisma.todo.create({
      data: todo1,
    });

    const { body } = await request(testServer.app)
      .delete(`/api/todos/${todo.id}`)
      .expect(300);

    expect(body).toEqual({ message: "Todo deleted successfully" });
    expect(body.todo).toEqual(todo);
  });

  test("should return a 404 api/todos/:id DELETE", () => async () => {
    const { body } = await request(testServer.app)
      .delete(`/api/todos/999`)
      .expect(404);
    console.log(body);

    expect(body).toEqual({
      error: "Todo with id 999 not found",
    });
  });
});
