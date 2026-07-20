import { test } from "../src/fixtures/fixture.js";
import { expect } from "@playwright/test";
import { TodoBuilder } from "../src/builders/todoBuilder.js";

// Группируем все DELETE-тесты.
test.describe("DELETE запросы", () => {
  // Запускаем по очереди (serial): тесты создают и удаляют задачи в общей базе,
  test.describe.configure({ mode: "serial" });

  test(
    "DELETE /todos/{id} — успешное удаление",
    { tag: "@delete" },
    async ({ apiFacade }) => {
      // создаем задачу, которую затем удалим
      const created = await apiFacade.todos.create(
        new TodoBuilder().withTitle("Удаляемая задача").build(),
      );
      const id = created.body.id;

      // удаляем задачу
      const { status } = await apiFacade.todos.delete(id);
      // успешное удаление — код 200
      expect(status).toBe(200);

      // бизнес-проверка: после удаления запрос этой же задачи должен вернуть 404
      const { status: getStatus } = await apiFacade.todos.getById(id);
      expect(getStatus).toBe(404);
    },
  );

  test(
    "DELETE /todos/{id} — удаленной задачи больше нет в общем списке",
    { tag: "@delete" },
    async ({ apiFacade }) => {
      // создаем задачу и запоминаем ее id
      const created = await apiFacade.todos.create(
        new TodoBuilder().withTitle("Временная задача").build(),
      );
      const id = created.body.id;

      // до удаления задача с этим id обязана присутствовать в списке
      const before = await apiFacade.todos.getAll();
      // some(...) проверяет, есть ли в массиве хотя бы один элемент с нашим id
      expect(before.body.todos.some((t) => t.id === id)).toBe(true);

      // удаляем задачу
      await apiFacade.todos.delete(id);

      // после удаления именно этой задачи в списке быть не должно.
      // проверяем по id (а не по количеству), чтобы не зависеть от параллельных тестов
      const after = await apiFacade.todos.getAll();
      expect(after.body.todos.some((t) => t.id === id)).toBe(false);
    },
  );

  test(
    "DELETE /todos/{id} — повторное удаление уже удаленной задачи возвращает 404",
    { tag: "@delete" },
    async ({ apiFacade }) => {
      // создаем задачу
      const created = await apiFacade.todos.create(new TodoBuilder().build());
      const id = created.body.id;

      // удаляем ее первый раз (успешно)
      await apiFacade.todos.delete(id);
      // удаляем повторно — задачи уже нет
      const { status } = await apiFacade.todos.delete(id);

      // повторное удаление несуществующей задачи — ошибка 404
      expect(status).toBe(404);
    },
  );

  test(
    "DELETE /todos/{id} — удаление несуществующего id сразу возвращает 404",
    { tag: "@delete" },
    async ({ apiFacade }) => {
      // пытаемся удалить задачу с заведомо несуществующим id
      const { status } = await apiFacade.todos.delete(999999);

      // такой задачи нет — сервер отвечает 404
      expect(status).toBe(404);
    },
  );
});
