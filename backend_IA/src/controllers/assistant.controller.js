import assistantService from '../services/assistant.service.js';

const assistantController = {
  async chat(req, res, next) {
    try {
      const result = await assistantService.reply(req.chatRequest, req.authToken);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
};

export default assistantController;
