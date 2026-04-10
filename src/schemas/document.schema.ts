/* eslint-disable prettier/prettier */
import { Schema } from 'mongoose';

export const DocumentSchema = new Schema({
  text: String,
  embedding: [Number],
});