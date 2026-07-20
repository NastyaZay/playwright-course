import { test } from "../src/fixtures/fixture.js";
import { expect } from "@playwright/test";
import { TodoBuilder } from "../src/builders/todoBuilder.js";

// describe — группирует связанные тесты под общим названием "GET запросы".
test.describe("GET запросы", () => {
  test(
    "GET /challenges — возвращает весь список",
    { tag: "@get" },
    async ({ apiFacade }) => {
      const { status, body } = await apiFacade.challenger.getChallenges(
        apiFacade.challengerId,
      );

      // проверяем, что запрос успешен (код 200)
      expect(status).toBe(200);
      // проверяем, что поле challenges — это массив
      expect(Array.isArray(body.challenges)).toBe(true);
      // проверяем, что список не пустой
      expect(body.challenges.length).toBeGreaterThan(0);
      // проверяем, что у первого элемента есть поле id
      expect(body.challenges[0]).toHaveProperty("id");
      // проверяем, что у первого элемента есть поле name
      expect(body.challenges[0]).toHaveProperty("name");
      // проверяем, что у первого элемента есть поле status
      expect(body.challenges[0]).toHaveProperty("status");
    },
  );

  test(
    "GET /todos — возвращает список в правильной структуре",
    { tag: "@get" },
    async ({ apiFacade }) => {
      // получаем список всех задач
      const { status, body } = await apiFacade.todos.getAll();

      // ждем успешный код 200
      expect(status).toBe(200);
      // поле todos должно быть массивом
      expect(Array.isArray(body.todos)).toBe(true);
      // проверяем каждую задачу в списке
      body.todos.forEach((todo) => {
        // у задачи должно быть поле id
        expect(todo).toHaveProperty("id");
        // у задачи должно быть поле title
        expect(todo).toHaveProperty("title");
        // у задачи должно быть поле doneStatus
        expect(todo).toHaveProperty("doneStatus");
        // doneStatus обязан быть булевым (true/false), а не строкой или числом
        expect(typeof todo.doneStatus).toBe("boolean");
      });
    },
  );

  test(
    "GET /todos?doneStatus=true — фильтр возвращает только выполненные",
    { tag: "@get" },
    async ({ apiFacade }) => {
      // запрашиваем задачи с фильтром doneStatus=true
      const { status, body } = await apiFacade.todos.getAll({
        doneStatus: "true",
      });

      // ждем успешный код 200
      expect(status).toBe(200);
      // бизнес-правило: в отфильтрованном списке КАЖДАЯ задача должна быть выполненной
      body.todos.forEach((todo) => {
        expect(todo.doneStatus).toBe(true);
      });
    },
  );

  test(
    "GET /todos/{id} — по существующему id",
    { tag: "@get" },
    async ({ apiFacade }) => {
      // сначала создаем задачу, чтобы гарантированно иметь существующий id
      const created = await apiFacade.todos.create(
        new TodoBuilder().withTitle("Задача для проверки GET по id").build(),
      );
      // запоминаем id созданной задачи
      const newId = created.body.id;

      // теперь запрашиваем эту задачу по ее id
      const { status, body } = await apiFacade.todos.getById(newId);

      // ждем успешный код 200
      expect(status).toBe(200);
      // проверяем, что вернулась именно та задача (id совпадает)
      expect(body.todos[0].id).toBe(newId);
      // и что заголовок тоже совпадает с тем, что мы создавали
      expect(body.todos[0].title).toBe("Задача для проверки GET по id");
    },
  );

  test(
    "GET /todos/{id} — несуществующий id возвращает 404",
    { tag: "@get" },
    async ({ apiFacade }) => {
      // запрашиваем задачу с заведомо несуществующим id
      const { status } = await apiFacade.todos.getById(999999);

      // сервер должен ответить 404 Not Found (задача не найдена)
      expect(status).toBe(404);
    },
  );

  test(
    "GET /todos/{id} — id в нечисловом формате тоже возвращает 404",
    { tag: "@get" },
    async ({ apiFacade }) => {
      // передаем в качестве id строку "abc" вместо числа
      const { status } = await apiFacade.todos.getById("abc");

      // такой задачи не существует, поэтому ждем 404
      expect(status).toBe(404);
    },
  );

  test(
    "HEAD /todos — возвращает 200 и заголовки без тела ответа",
    { tag: "@get" },
    async ({ apiFacade }) => {
      // выполняем HEAD-запрос к списку задач
      const { status, headers } = await apiFacade.todos.headTodos();

      // ждем успешный код 200
      expect(status).toBe(200);
      // заголовок content-type должен присутствовать, даже несмотря на отсутствие тела
      expect(headers["content-type"]).toBeDefined();
    },
  );

  test(
    "OPTIONS /todos — заголовок Allow перечисляет поддерживаемые методы",
    { tag: "@options" },
    async ({ apiFacade }) => {
      // выполняем OPTIONS-запрос, чтобы узнать список разрешенных методов
      const { status, headers } = await apiFacade.todos.optionsTodos();

      // ждем успешный код 200
      expect(status).toBe(200);
      // берем заголовок allow; если его вдруг нет — используем пустую строку, чтобы не упасть
      const allow = headers["allow"] ?? "";
      // среди разрешенных методов обязательно должен быть GET
      expect(allow).toContain("GET");
      // и POST тоже
      expect(allow).toContain("POST");
    },
  );

  test(
    "GET /todos — с неподдерживаемым Accept (application/gzip) возвращает 406",
    { tag: "@get" },
    async ({ apiFacade }) => {
      // просим сервер отдать ответ в формате application/gzip, который он не умеет отдавать.
      // именно gzip, а не xml: xml сервер поддерживает и вернул бы 200
      const { status, body } = await apiFacade.todos.getAllWithHeaders({
        Accept: "application/gzip",
      });

      // сервер не может выполнить такой формат, поэтому ждем 406
      expect(status).toBe(406);
      // проверяем, что в ответе есть осмысленное тело (а не пустота)
      expect(body).toBeTruthy();
    },
  );

  test(
    "GET /challenger/{guid} — возвращает данные challenger",
    { tag: "@get" },
    async ({ apiFacade }) => {
      // запрашиваем данные текущей сессии по ее id
      const { status, body } = await apiFacade.challenger.getChallengerById(
        apiFacade.challengerId,
      );

      // ждем успешный код 200
      expect(status).toBe(200);
      // тело должно быть непустым
      expect(body).toBeTruthy();
      // и это должен быть объект
      expect(typeof body).toBe("object");
      // это данные одной сессии, а не список требований, поэтому challenges массивом быть не должно
      expect(Array.isArray(body.challenges)).toBe(false);
    },
  );
});
