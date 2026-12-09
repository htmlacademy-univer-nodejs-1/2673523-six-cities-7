import convict from 'convict';

export type RestSchema = {
  PORT: number;
  DB_HOST: string;
  DB_PORT: number;
  DB_USER: string;
  DB_PASSWORD: string;
  DB_NAME: string;
  SALT: string;
  UPLOAD_DIRECTORY: string;
  JWT_SECRET: string;
};

export const restSchema = convict<RestSchema>({
  PORT: {
    doc: 'Порт для подключений',
    format: 'port',
    env: 'PORT',
    default: null,
  },
  DB_HOST: {
    doc: 'Хост БД',
    format: String,
    env: 'DB_HOST',
    default: null,
  },
  DB_PORT: {
    doc: 'Порт БД',
    format: 'port',
    env: 'DB_PORT',
    default: null,
  },
  DB_USER: {
    doc: 'Логин БД',
    format: String,
    env: 'DB_USER',
    default: null,
  },
  DB_PASSWORD: {
    doc: 'Пароль БД',
    format: String,
    env: 'DB_PASSWORD',
    default: null,
  },
  DB_NAME: {
    doc: 'Имя БД',
    format: String,
    env: 'DB_NAME',
    default: null,
  },
  SALT: {
    doc: 'Соль хеширования паролей',
    format: String,
    env: 'SALT',
    default: null,
  },
  UPLOAD_DIRECTORY: {
    doc: 'Директория для пользовательских файлов',
    format: String,
    env: 'UPLOAD_DIRECTORY',
    default: null,
  },
  JWT_SECRET: {
    doc: 'Секрет для подписи токенов авторизации',
    format: (value: unknown) => {
      if (typeof value !== 'string' || !value.trim()) {
        throw new Error('JWT_SECRET должен быть непустой строкой');
      }
    },
    env: 'JWT_SECRET',
    default: null,
  },
});
