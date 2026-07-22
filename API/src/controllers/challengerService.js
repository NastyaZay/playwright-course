import { BaseService } from "./baseService.js";

export class ChallengerService extends BaseService {
  // createChallenger — POST /challenger, создает новую сессию.
  async createChallenger() {
    // Отправляем POST без тела; сервер создаст сессию.
    const response = await this.request.post("challenger");
    // id новой сессии приходит в заголовке ответа x-challenger, забираем его оттуда.
    const challengerId = response.headers()["x-challenger"];
    // Возвращаем статус и полученный id, чтобы тест мог их проверить.
    return {
      status: response.status(),
      challengerId,
    };
  }

  // getChallengerById — GET /challenger/{guid}, получить данные существующей сессии по ее id.
  async getChallengerById(challengerId) {
    const response = await this.request.get(`challenger/${challengerId}`, {
      headers: this._headers({ "X-CHALLENGER": challengerId }),
    });
    const body = await response.json();
    return { status: response.status(), body };
  }

  // restoreChallenger — PUT /challenger/{guid}, восстановить (сохранить) состояние сессии по id.
  async restoreChallenger(challengerId) {
    const response = await this.request.put(`challenger/${challengerId}`, {
      headers: this._headers({ "X-CHALLENGER": challengerId }),
    });

    const body = await response.json();
    return { status: response.status(), body };
  }
}
