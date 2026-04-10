/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Body, Controller, Post } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AIService } from '../ai/ai.service';
@Controller('upload')
export class UploadController {
  constructor(
    @InjectModel('Document') private docModel: Model<any>,
    private aiService: AIService,
  ) {}
  @Post()
  async upload(@Body() body: { text: string }) {
    const chunks = body.text.split('\n');

    for (const chunk of chunks) {
      const embedding = await this.aiService.createEmbedding(chunk);

      await this.docModel.create({
        text: chunk,
        embedding,
      });
    }

    return { message: 'Uploaded' };
  }
}
