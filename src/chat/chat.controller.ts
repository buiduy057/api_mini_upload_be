/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/require-await */
import { Body, Controller, Post, Res } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Response } from 'express';
import { Model } from 'mongoose';
import { AIService } from '../ai/ai.service';
type GeminiResponse = {
  candidates: {
    content: {
      parts: {
        text: string;
      }[];
    };
  }[];
};
@Controller('chat')
export class ChatController {
  // @Post()
  // async chat(@Body() body: { message: string }, @Res() res: Response) {
  //   // set header cho streaming
  //   res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  //   res.setHeader('Transfer-Encoding', 'chunked');
  //   const data = await axios.post<GeminiResponse>(
  //     `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`,
  //     {
  //       contents: [
  //         {
  //           parts: [{ text: body.message }],
  //         },
  //       ],
  //     },
  //   );
  //   const reply =
  //     data.data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response';
  //   for (const char of reply) {
  //     res.write(char);
  //     await new Promise((r) => setTimeout(r, 10)); // delay cho giống stream
  //   }

  //   res.end();
  //   // return { reply };
  // }

  constructor(
    @InjectModel('Document') private docModel: Model<any>,
    private aiService: AIService,
  ) {}
  async getContext(question: string) {
    const docs = await this.docModel.find();
    const qEmbedding = await this.aiService.createEmbedding(question);
    const scored = docs.map((doc) => ({
      text: doc?.text,
      score: this.aiService.cosineSimilarity(qEmbedding, doc.embedding),
    }));
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((d: any) => d.text)
      .join('\n');
  }

  @Post()
  async chat(@Body() body: { message: string }, @Res() res: Response) {
    const context = await this.getContext(body.message);
    const prompt = `
        Answer based on context:

        ${context}

        Question:
        ${body.message} `;
    res.setHeader('Content-Type', 'text/plain');
    await this.aiService.streamGenerate(prompt, res);
  }
}
