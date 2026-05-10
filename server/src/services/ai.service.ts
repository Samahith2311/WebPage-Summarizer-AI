import OpenAI from 'openai';
import { SummaryRequest, SummaryResponse, SummaryStyle, ChatRequest } from '../../../shared/types';

export class AIService {
  private openai: OpenAI | null = null;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    }
  }

  private getPromptForStyle(style: SummaryStyle, length: number): string {
    const lengthMap = {
      short: 'concise',
      detailed: 'thorough',
      bullets: 'bullet points',
      insights: 'key insights and takeaways',
      beginner: 'simple, easy-to-understand language (ELI5)',
      technical: 'technical and in-depth analysis',
      notes: 'structured study notes',
      tldr: 'a very brief TL;DR summary'
    };

    return `Summarize the following content in a ${lengthMap[style] || 'balanced'} style. 
    The summary should be approximately ${length}% of the original content's density.
    Focus on the most important information, ignore ads and navigation text.`;
  }

  async summarize(req: SummaryRequest): Promise<SummaryResponse> {
    if (!this.openai) {
      return this.getMockSummary(req);
    }

    try {
      const prompt = this.getPromptForStyle(req.style, req.length);
      
      const response = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: "You are a professional web content summarizer." },
          { role: "user", content: `${prompt}\n\nTitle: ${req.title}\n\nContent: ${req.content}` }
        ],
        temperature: 0.5,
      });

      const summary = response.choices[0].message.content || 'Failed to generate summary.';
      
      // Post-processing to extract key points and tags (simplified for now)
      const keyPoints = summary.split('\n').filter(line => line.trim().startsWith('-')).map(line => line.replace(/^- /, ''));

      return {
        summary,
        keyPoints: keyPoints.length > 0 ? keyPoints : undefined,
        estimatedReadingTime: Math.ceil(req.content.split(' ').length / 200),
        tags: ['AI-Generated', req.style]
      };
    } catch (error) {
      console.error('AI Summarization Error:', error);
      throw new Error('Failed to summarize content');
    }
  }

  async chat(req: ChatRequest): Promise<string> {
    if (!this.openai) {
      return "AI service is not configured (missing API key).";
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: `You are an AI assistant helping a user understand a webpage. Use the following page content as context for your answers:\n\n${req.pageContent}` },
          ...req.messages.map(m => ({ role: m.role as "user" | "assistant", content: m.content }))
        ],
      });

      return response.choices[0].message.content || 'No response from AI.';
    } catch (error) {
      console.error('AI Chat Error:', error);
      throw new Error('Failed to process chat');
    }
  }

  private getMockSummary(req: SummaryRequest): SummaryResponse {
    return {
      summary: `[MOCK SUMMARY] This is a mock summary of "${req.title}" because no OpenAI API key was provided. The original content has ${req.content.length} characters. You requested a ${req.style} summary at ${req.length}% length.`,
      keyPoints: ['Feature 1: Smart Summarization', 'Feature 2: Multi-style Support', 'Feature 3: Dark Mode'],
      estimatedReadingTime: 2,
      tags: ['Mock', 'Development']
    };
  }
}

export const aiService = new AIService();
