import { test } from "../src/fixtures/fixture.js";
import { expect } from "@playwright/test";
import { TodoBuilder } from "../src/builders/todoBuilder.js";

// Группируем все POST-тесты.
test.describe("POST запросы", () => {
  // configure({ mode: "serial" }) — запускать тесты этого файла ПО ОЧЕРЕДИ, а не параллельно.
  test.describe.configure({ mode: "serial" });

  test(
    "POST /challenger — создает новую сессию и возвращает guid в заголовке",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // создаем новую сессию
      const { status, challengerId } =
        await apiFacade.challenger.createChallenger();

      // при создании сессии сервер отвечает кодом 201
      expect(status).toBe(201);
      // id новой сессии должен быть получен (не undefined)
      expect(challengerId).toBeDefined();
      // и это должна быть непустая строка
      expect(challengerId.length).toBeGreaterThan(0);
    },
  );

  test(
    "POST /todos — с валидными данными создает задачу, поля совпадают",
    { tag: "@post" },
    async ({ apiFacade }) => {
      const payload = new TodoBuilder()
        .withTitle("Сделать дз")
        .withDoneStatus(false)
        .withDescription("В субботу утром")
        .build();

      // отправляем запрос на создание
      const { status, body } = await apiFacade.todos.create(payload);

      // при успешном создании сервер отвечает 201
      expect(status).toBe(201);
      // главная бизнес-проверка: сервер вернул те же данные, что мы отправили
      expect(body.title).toBe(payload.title);
      expect(body.doneStatus).toBe(payload.doneStatus);
      expect(body.description).toBe(payload.description);
      // и добавил сгенерированный id
      expect(body.id).toBeDefined();
    },
  );

  test(
    "POST /todos — без title возвращает 400",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // готовим задачу БЕЗ обязательного поля title
      const payload = new TodoBuilder().withoutTitle().build();

      // пытаемся создать
      const { status } = await apiFacade.todos.create(payload);

      // без обязательного поля сервер должен отклонить запрос с 400 Bad Request
      expect(status).toBe(400);
    },
  );

  test(
    "POST /todos — без description (поле необязательное) успешно создает задачу",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // готовим задачу без description — это поле необязательное
      const payload = new TodoBuilder().withoutDescription().build();

      const { status, body } = await apiFacade.todos.create(payload);

      // задача должна создаться успешно (201)
      expect(status).toBe(201);
      // заголовок совпадает с отправленным
      expect(body.title).toBe(payload.title);
      // description сервер подставит сам — пустую строку по умолчанию
      expect(body.description).toBe("");
    },
  );

  test(
    "POST /todos — title ровно на границе лимита (50 символов) успешно создается",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // создаем заголовок ровно из 50 символов (это максимум по документации)
      const title = "a".repeat(50);
      const payload = new TodoBuilder().withTitle(title).build();

      const { status, body } = await apiFacade.todos.create(payload);

      // граничное значение допустимо, поэтому ждем успех 201
      expect(status).toBe(201);
      // заголовок сохранился как есть
      expect(body.title).toBe(title);
      // и его длина ровно 50
      expect(body.title.length).toBe(50);
    },
  );

  test(
    "POST /todos — title длиннее лимита (51 символ) возвращает 400",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // билдер сделает заголовок длиной 51 символ (на 1 больше лимита)
      const payload = new TodoBuilder().withTitleLongerThan(50).build();

      const { status } = await apiFacade.todos.create(payload);

      // превышение лимита — ошибка 400
      expect(status).toBe(400);
    },
  );

  test(
    "POST /todos — doneStatus неверного типа (строка) возвращает 400",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // кладем в doneStatus строку "bob" вместо булева значения
      const payload = new TodoBuilder().withInvalidDoneStatus("bob").build();

      const { status } = await apiFacade.todos.create(payload);

      // неверный тип поля — ошибка 400
      expect(status).toBe(400);
    },
  );

  test(
    "POST /todos — с лишним (неожиданным) полем в теле возвращает 400",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // добавляем поле priority, которого нет в схеме задачи
      const payload = new TodoBuilder()
        .withExtraField("priority", "high")
        .build();

      const { status } = await apiFacade.todos.create(payload);

      // сервер не принимает неизвестные поля — ошибка 400
      expect(status).toBe(400);
    },
  );

  test(
    "POST /todos — doneStatus = true корректно сохраняется",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // создаем задачу со статусом "выполнена"
      const payload = new TodoBuilder().withDoneStatus(true).build();

      const { status, body } = await apiFacade.todos.create(payload);

      // ждем успех 201
      expect(status).toBe(201);
      // и проверяем, что статус сохранился как true
      expect(body.doneStatus).toBe(true);
    },
  );

  test(
    "POST /todos — с неподдерживаемым Content-Type возвращает 415 Unsupported Media Type",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // отправляем ВАЛИДНОЕ JSON-тело, но с заведомо несуществующим Content-Type "bob".
      // важно: НЕ application/xml — xml сервер умеет принимать, и на него он вернул бы 400.
      // тело сериализуем в строку сами, чтобы Playwright не подставил свой application/json
      const validPayload = new TodoBuilder().withTitle("bob todo").build();

      const { status, body } = await apiFacade.todos.createWithRawBody(
        JSON.stringify(validPayload),
        { "content-type": "bob" },
      );

      // неподдерживаемый тип содержимого — ошибка 415
      expect(status).toBe(415);
      // проверяем, что тело ответа не пустое
      expect(body).toBeTruthy();
      // и что в тексте ошибки упоминается наш неподдерживаемый тип "bob"
      expect(JSON.stringify(body).toLowerCase()).toContain("bob");
    },
  );

  test(
    "POST /todos/{id} — частичное обновление существующей задачи через POST (amend)",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // создаем задачу, которую потом частично изменим
      const created = await apiFacade.todos.create(
        new TodoBuilder().withTitle("Исходный заголовок").build(),
      );
      const id = created.body.id;

      // меняем только doneStatus, не трогая остальные поля
      const { status, body } = await apiFacade.todos.amendViaPost(id, {
        doneStatus: true,
      });

      // частичное обновление успешно — код 200
      expect(status).toBe(200);
      // заголовок мы не передавали — он должен остаться прежним
      expect(body.title).toBe("Исходный заголовок");
      // а doneStatus должен обновиться на true
      expect(body.doneStatus).toBe(true);
    },
  );

  test(
    "POST /todos — тело длиннее лимита контента возвращает 413",
    { tag: "@post" },
    async ({ apiFacade }) => {
      const payload = new TodoBuilder().withContentLongerThan(5000).build();
      const { status, body } = await apiFacade.todos.create(payload);

      // слишком большое тело — ошибка 413
      expect(status).toBe(413);
      // тело ответа с описанием ошибки должно присутствовать
      expect(body).toBeTruthy();
    },
  );

  test(
    "POST /todos/{id} — обновление несуществующей сущности через POST возвращает 404",
    { tag: "@post" },
    async ({ apiFacade }) => {
      // пытаемся изменить с несуществующим id
      const { status } = await apiFacade.todos.amendViaPost(999999, {
        doneStatus: true,
      });

      // такой сущности нет — сервер отвечает 404
      expect(status).toBe(404);
    },
  );
});
