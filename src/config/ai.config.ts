import { registerAs } from '@nestjs/config';

export default registerAs('ai', () => ({
  groqApiKey: process.env.GROQ_API_KEY,
  groqModel: process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile',
}));
