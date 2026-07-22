import { BaseService } from "./baseService.js";

export class ChallengesService extends BaseService {
  // getChallenges — GET /challenges, получить список всех требований с их статусами.
  async getChallenges(challengerId) {
    const response = await this.request.get("challenges", {
      headers: this._headers({ "X-CHALLENGER": challengerId }),
    });
    const body = await response.json();
    return { status: response.status(), body };
  }
}
