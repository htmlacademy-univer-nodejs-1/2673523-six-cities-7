import {config} from 'dotenv';
import {inject, injectable} from 'inversify';
import {Component} from '../../types/index.js';
import {Logger} from '../logger/index.js';
import {Config} from './config.interface.js';
import {restSchema, RestSchema} from './rest-schema.js';

@injectable()
export class RestConfig implements Config<RestSchema> {
  private readonly config: RestSchema;

  constructor(@inject(Component.Logger) private readonly logger: Logger) {
    const {error} = config();
    if (error && (!('code' in error) || error.code !== 'ENOENT')) {
      throw new Error('Не удалось прочитать файл .env', {cause: error});
    }

    restSchema.load({});
    const missing = Object.entries(restSchema.getProperties())
      .filter(([, value]) => value === null || (typeof value === 'string' && !value.trim()))
      .map(([key]) => key);
    if (missing.length > 0) {
      throw new Error(`Не заданы обязательные параметры: ${missing.join(', ')}`);
    }

    restSchema.validate({allowed: 'strict'});
    this.config = restSchema.getProperties();
    this.logger.info('Конфигурация загружена');
  }

  public get<K extends keyof RestSchema>(key: K): RestSchema[K] {
    return this.config[key];
  }
}
