import { Router } from 'express';
import { aiService } from '../services/ai.service';
import { SummaryRequest, ChatRequest } from '../../../shared/types';

const router = Router();

router.post('/generate', async (req, res) => {
  try {
    const summaryReq: SummaryRequest = req.body;
    const result = await aiService.summarize(summaryReq);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/chat', async (req, res) => {
  try {
    const chatReq: ChatRequest = req.body;
    const result = await aiService.chat(chatReq);
    res.json({ response: result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
