import { test } from "../src/fixtures/fixture.js";
import { expect } from "@playwright/test";

test.describe("Heartbeat (/heartbeat) — служебные сценарии", () => {
  test(
    "GET /heartbeat — сервис жив, возвращает 204 No Content",
    { tag: "@get" },
    async ({ apiFacade }) => {
      // отправляем GET-запрос
      const { status } = await apiFacade.heartbeat.ping();

      // бизнес-правило: 204 означает "сервис работает", тела при этом нет
      expect(status).toBe(204);
    },
  );

  test(
    "DELETE /heartbeat — метод запрещен на этом ресурсе, возвращает 405",
    { tag: "@delete" },
    async ({ apiFacade }) => {
      // пытаемся удалить heartbeat (метод DELETE тут не разрешен)
      const { status } = await apiFacade.heartbeat.remove();

      // сервер отвечает 405 Method Not Allowed (метод не разрешен)
      expect(status).toBe(405);
    },
  );

  test(
    "PATCH /heartbeat — специально сделанная внутренняя ошибка, возвращает 500",
    { tag: "@patch" },
    async ({ apiFacade }) => {
      // отправляем PATCH-запрос
      const { status } = await apiFacade.heartbeat.patch();

      // по заданию сервер намеренно возвращает 500
      expect(status).toBe(500);
    },
  );

  test(
    "POST /heartbeat + X-HTTP-Method-Override: DELETE — обход запрета не срабатывает, 405",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // пытаемся выполнить DELETE через POST с заголовком-подменой метода
      const { status } = await apiFacade.heartbeat.overrideAsDelete();

      // бизнес-правило: даже эмуляция DELETE через заголовок должна получить тот же отказ 405
      expect(status).toBe(405);
    },
  );
});
