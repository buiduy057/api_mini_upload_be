/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ChatController } from './chat/chat.controller';
import { ConfigModule } from '@nestjs/config';
import { UploadController } from './upload/upload.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { DocumentSchema } from './schemas/document.schema';
import { AIService } from './ai/ai.service';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(
      'mongodb+srv://buiduy057_db_user:xcV6xTjrGVAnvvmG@chat.lknqatu.mongodb.net/chat',
      {
        connectionFactory: (connection) => {
          console.log('✅ MongoDB connected');
          return connection;
        },
      },
    ),
    MongooseModule.forFeature([{ name: 'Document', schema: DocumentSchema }]),
  ],
  controllers: [AppController, ChatController, UploadController],
  providers: [AppService, AIService],
})
export class AppModule {}
