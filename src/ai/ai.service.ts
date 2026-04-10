/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class AIService {
  private API_KEY = process.env.GEMINI_API_KEY;
  // 🔹 Embedding
  async createEmbedding(text: string) {
    const res: any = await axios.post(
      'https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent',
      {
        content: {
          parts: [{ text }],
        },
      },
      {
        params: { key: this.API_KEY },
      },
    );

    return res.data.embedding.values;
  }
  // 🔹 cosine similarity
  cosineSimilarity(a: number[], b: number[]) {
    const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return dot / (magA * magB);
  }
  // 🔹 streaming Gemini
  async streamGenerate(prompt: string, res: any) {
    const response: any = await axios.post(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:streamGenerateContent',
      {
        contents: [{ parts: [{ text: prompt }] }],
      },
      {
        responseType: 'stream',
        params: { key: this.API_KEY },
      },
    );
    response.data.on('data', (chunk: any) => {
      const text = chunk.toString();
      res.write(text);
    });
    response.data.on('end', () => {
      res.end();
    });
  }
}
