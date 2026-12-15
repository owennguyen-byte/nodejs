import type { Order } from "./order.js";
import { readFile } from "node:fs/promises";

export interface IOrderRepository {
  findAll(): Promise<Order[]>;
}

export class JsonOrderRepository implements IOrderRepository {
  constructor(private readonly path: string) {}
  async findAll(): Promise<Order[]> {
    const text = await readFile(this.path, "utf8");
    const data = JSON.parse(text);
    return data as Order[];
  }
}

export class InMemoryOrderRepository implements IOrderRepository {
  constructor(private readonly orders: Order[]) {}

  async findAll(): Promise<Order[]> {
    return this.orders;
  }
}
