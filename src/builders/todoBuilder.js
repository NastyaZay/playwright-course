export class TodoBuilder {
  constructor() {
    this.todo = {
      title: "Test todo title",
      doneStatus: false,
      description: "Test todo description",
    };
  }

  // задать заголовок
  withTitle(title) {
    this.todo.title = title;
    return this;
  }

  // задать статус выполнения (true/false)
  withDoneStatus(doneStatus) {
    this.todo.doneStatus = doneStatus;
    return this;
  }

  // задать описание задачи
  withDescription(description) {
    this.todo.description = description;
    return this;
  }

  // убрать поле title целиком — нужно для негативных тестов (обязательное поле отсутствует)
  withoutTitle() {
    delete this.todo.title;
    return this;
  }

  // убрать поле description целиком — description необязательное, полезно для позитивного теста
  withoutDescription() {
    delete this.todo.description;
    return this;
  }

  // сгенерировать заголовок длиннее допустимого лимита (по API Challenges лимит — 50 символов)
  withTitleLongerThan(maxLength = 50) {
    this.todo.title = "a".repeat(maxLength + 1);
    return this;
  }

  // сгенерировать описание длиннее допустимого лимита (лимит — 200 символов)
  withDescriptionLongerThan(maxLength = 200) {
    this.todo.description = "b".repeat(maxLength + 1);
    return this;
  }

  // сгенерировать description с очень большим содержимым — для challenge POST /todos (413).
  withContentLongerThan(maxLength = 5000) {
    this.todo.description = "x".repeat(maxLength + 1);
    return this;
  }

  // добавить произвольное поле — для проверки, что лишние поля API не принимает (400)
  withExtraField(fieldName, value) {
    this.todo[fieldName] = value;
    return this;
  }

  // задать doneStatus некорректного типа — для негативных тестов
  withInvalidDoneStatus(value) {
    this.todo.doneStatus = value;
    return this;
  }

  // финальная сборка — возвращаем копию объекта, чтобы билдер можно было переиспользовать
  build() {
    return { ...this.todo };
  }
}
