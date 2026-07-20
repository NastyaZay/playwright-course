import { BaseService } from "./baseService.js";

export class HeartbeatService extends BaseService {
  // ping — GET /heartbeat. Проверяем, что сервис жив (ожидаем статус 204 No Content).
  async ping() {
    const response = await this.request.get("heartbeat", {
      headers: this._headers(),
    });
    // Тело нам не нужно (при 204 его и нет), поэтому возвращаем только статус.
    return { status: response.status() };
  }

  // remove — DELETE /heartbeat. Метод DELETE на этом ресурсе запрещен (ожидаем 405 Method Not Allowed).
  async remove() {
    const response = await this.request.delete("heartbeat", {
      headers: this._headers(),
    });
    return { status: response.status() };
  }

  // patch — PATCH /heartbeat. Здесь сервер намеренно возвращает 500 (внутренняя ошибка) — это часть задания.
  async patch() {
    const response = await this.request.patch("heartbeat", {
      headers: this._headers(),
    });
    return { status: response.status() };
  }

  // overrideAsDelete — POST /heartbeat с заголовком X-HTTP-Method-Override: DELETE.
  async overrideAsDelete() {
    const response = await this.request.post("heartbeat", {
      headers: this._headers({ "X-HTTP-Method-Override": "DELETE" }),
    });
    return { status: response.status() };
  }
}
