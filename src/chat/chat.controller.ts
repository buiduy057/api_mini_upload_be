/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/require-await */
import { Body, Controller, Post, Res } from '@nestjs/common';
import axios from 'axios';
import type { Response } from 'express';
import { streamText } from "ai";
import { google } from "@ai-sdk/google";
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
  @Post()
  async chat(@Body() body: { message: string }, @Res() res: Response) {
    // set header cho streaming
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');
     const data  = await axios.post<GeminiResponse>(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            contents: [
              {
                parts: [{ text: body.message }],
              },
            ],
          }
     );
      const reply =
        data.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "No response";
      for (const char of reply) {
        res.write(char);
        await new Promise((r) => setTimeout(r, 10)); // delay cho giống stream
      }

    res.end();
      // return { reply };
  }
}
