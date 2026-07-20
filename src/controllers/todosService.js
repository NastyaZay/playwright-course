import { parseBody } from "../helpers/parse-body.js";
import { BaseService } from "./baseService.js";

export class TodosService extends BaseService {
  constructor({ request, challengerId }) {
    super({ request, challengerId });
  }

  // getAll — GET /todos, получить список всех задач. params = {} — необязательные параметры фильтра.
  async getAll(params = {}) {
    const response = await this.request.get("todos", {
      params,
      headers: this._headers(),
    });

    const body = await parseBody(response);
    return { status: response.status(), body };
  }

  // getAllWithHeaders — GET /todos, но с дополнительными заголовками.
  async getAllWithHeaders(extraHeaders) {
    const response = await this.request.get("todos", {
      headers: this._headers(extraHeaders),
    });

    const body = await parseBody(response);
    return { status: response.status(), body };
  }

  // getById — GET /todos/{id}, получить по идентификатору.
  async getById(id) {
    const response = await this.request.get(`todos/${id}`, {
      headers: this._headers(),
    });

    const body = await parseBody(response);
    return { status: response.status(), body };
  }

  // headTodos — HEAD /todos. Dозвращает только заголовки и статус, без тела.
  async headTodos() {
    const response = await this.request.head("todos", {
      headers: this._headers(),
    });
    return { status: response.status(), headers: response.headers() };
  }

  // optionsTodos — OPTIONS /todos. Запрос показывает, какие HTTP-методы разрешены на этом ресурсе.
  async optionsTodos() {
    const response = await this.request.fetch("todos", {
      method: "OPTIONS",
      headers: this._headers(),
    });

    return { status: response.status(), headers: response.headers() };
  }

  // create — POST /todos, создание.
  async create(data) {
    const response = await this.request.post("todos", {
      data,
      headers: this._headers(),
    });

    const body = await parseBody(response);
    return { status: response.status(), body };
  }

  // createWithRawBody — POST /todos с "сырым" телом (строкой) и произвольным Content-Type.
  async createWithRawBody(rawBody, extraHeaders) {
    const response = await this.request.post("todos", {
      data: rawBody,
      headers: this._headers(extraHeaders),
    });

    const body = await parseBody(response);
    return { status: response.status(), body };
  }

  // updateFull — PUT /todos/{id}, полное обновление.
  async updateFull(id, data) {
    const response = await this.request.put(`todos/${id}`, {
      data: { id, ...data },
      headers: this._headers(),
    });

    const body = await parseBody(response);
    return { status: response.status(), body };
  }

  // amendViaPost — POST /todos/{id}, частичное обновление.
  async amendViaPost(id, data) {
    const response = await this.request.post(`todos/${id}`, {
      data,
      headers: this._headers(),
    });

    const body = await parseBody(response);
    return { status: response.status(), body };
  }

  // updateFullRaw — PUT /todos/{id}
  // Нужно, чтобы проверить конфликт: когда id в теле не совпадает с id в адресе (ожидаем 400).
  async updateFullRaw(id, rawData) {
    const response = await this.request.put(`todos/${id}`, {
      data: rawData, // тело передаем ровно таким, каким его сформировал тест
      headers: this._headers(),
    });

    const body = await parseBody(response);
    return { status: response.status(), body };
  }

  // delete — DELETE /todos/{id}, удалить по id.
  async delete(id) {
    const response = await this.request.delete(`todos/${id}`, {
      headers: this._headers(),
    });

    const body = await parseBody(response);
    return { status: response.status(), body };
  }
}
