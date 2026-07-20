import { test } from "../src/fixtures/fixture.js";
import { expect } from "@playwright/test";
import { TodoBuilder } from "../src/builders/todoBuilder.js";

// Группируем все PUT-тесты.
test.describe("PUT запросы", () => {
  // Запускаем по очереди (serial)
  test.describe.configure({ mode: "serial" });

  test(
    "PUT /todos/{id} — полное обновление существующей сущности меняет все поля",
    { tag: "@put" },
    async ({ apiFacade }) => {
      // создаем сущность, которую потом полностью обновим
      const created = await apiFacade.todos.create(
        new TodoBuilder()
          .withTitle("До обновления")
          .withDoneStatus(false)
          .build(),
      );
      const id = created.body.id;

      // готовим полностью новый набор полей
      const updatedPayload = new TodoBuilder()
        .withTitle("После обновления")
        .withDoneStatus(true)
        .withDescription("Полностью новое описание")
        .build();

      // выполняем полное обновление через PUT
      const { status, body } = await apiFacade.todos.updateFull(
        id,
        updatedPayload,
      );

      // успешное обновление — код 200
      expect(status).toBe(200);
      // все поля должны замениться на новые (в этом суть PUT — полная замена)
      expect(body.title).toBe("После обновления");
      expect(body.doneStatus).toBe(true);
      expect(body.description).toBe("Полностью новое описание");
    },
  );

  test(
    "PUT /todos/{id} — частичное обновление (только title) возвращает 200",
    { tag: "@put" },
    async ({ apiFacade }) => {
      // создаем сущность
      const created = await apiFacade.todos.create(
        new TodoBuilder().withTitle("Заголовок до частичного PUT").build(),
      );
      const id = created.body.id;

      // передаем только title (по документации через PUT можно передать не все поля)
      const { status, body } = await apiFacade.todos.updateFull(id, {
        title: "Заголовок после частичного PUT",
      });

      // обновление успешно — код 200
      expect(status).toBe(200);
      // заголовок обновился
      expect(body.title).toBe("Заголовок после частичного PUT");
      // а doneStatus присутствует в ответе (со значением по умолчанию) и является булевым
      expect(typeof body.doneStatus).toBe("boolean");
    },
  );

  test(
    "PUT /todos/{id} — без title (обязательное поле) возвращает 400",
    { tag: "@put" },
    async ({ apiFacade }) => {
      // создаем сущность
      const created = await apiFacade.todos.create(new TodoBuilder().build());
      const id = created.body.id;

      // готовим тело БЕЗ обязательного title
      const invalidPayload = new TodoBuilder().withoutTitle().build();

      // пытаемся обновить без title
      const { status } = await apiFacade.todos.updateFull(id, invalidPayload);

      // без обязательного поля — ошибка 400
      expect(status).toBe(400);
    },
  );

  test(
    "PUT /todos/{id} — для несуществующего id возвращает 400 (PUT не создает записи)",
    { tag: "@put" },
    async ({ apiFacade }) => {
      // готовим валидную сущность
      const payload = new TodoBuilder().build();

      // пытаемся выполнить PUT на несуществующий id
      const { status } = await apiFacade.todos.updateFull(999999, payload);

      // по документации через PUT нельзя СОЗДАВАТЬ записи (id генерируются автоматически),
      // поэтому сервер отвечает 400, а не 404
      expect(status).toBe(400);
    },
  );

  test(
    "PUT /todos/{id} — id в теле, отличный от id в URL, возвращает 400",
    { tag: "@put" },
    async ({ apiFacade }) => {
      // создаем сущность
      const created = await apiFacade.todos.create(new TodoBuilder().build());
      const id = created.body.id;

      // отправляем в теле id, НЕ совпадающий с id в адресе (id + 999) — это конфликт
      const { status } = await apiFacade.todos.updateFullRaw(id, {
        id: id + 999,
        title: "Конфликт id",
        doneStatus: false,
      });

      // несовпадение id в адресе и теле — ошибка 400
      expect(status).toBe(400);
    },
  );
});
