export class BaseService {
  constructor({ request, challengerId = null }) {
    this.request = request;
    this.challengerId = challengerId;
  }

  _headers(extra = {}) {
    return { "X-CHALLENGER": this.challengerId, ...extra };
  }
}
