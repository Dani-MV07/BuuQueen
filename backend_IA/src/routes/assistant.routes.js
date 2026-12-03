import { Router } from 'express';
import assistantController from '../controllers/assistant.controller.js';
import requireBearerToken from '../middleware/require-bearer-token.js';
import validateChatRequest from '../schemas/chat.schema.js';

const router = Router();

router.post('/chat', requireBearerToken, validateChatRequest, assistantController.chat);

export default router;
