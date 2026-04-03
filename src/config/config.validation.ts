import * as Joi from 'joi';

export const configValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(3000),
  API_PREFIX: Joi.string().default('api/v1'),

  // API key for securing all endpoints
  API_KEY: Joi.string().required(),

  // SQLite — just a file path
  DB_PATH: Joi.string().default('./database.sqlite'),

  // Groq AI
  GROQ_API_KEY: Joi.string().required(),
  GROQ_MODEL: Joi.string().default('llama-3.3-70b-versatile'),
});
