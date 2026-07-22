import { ChallengerService } from "../controllers/challengerService.js";
import { ChallengesService } from "../controllers/challengesService.js";
import { TodosService } from "../controllers/todosService.js";
import { HeartbeatService } from "../controllers/heartbeatService.js";

export class ApiFacade {
  constructor({ request, challengerId }) {
    this.request = request;
    this.challengerId = challengerId;
    this.challenger = new ChallengerService({ request });
    this.challenges = new ChallengesService({ request, challengerId });
    this.todos = new TodosService({ request, challengerId });
    this.heartbeat = new HeartbeatService({ request, challengerId });
  }
}
