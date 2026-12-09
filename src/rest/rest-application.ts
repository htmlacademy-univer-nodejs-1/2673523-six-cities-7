import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import cors from 'cors';
import express, {Express} from 'express';
import asyncHandler from 'express-async-handler';
import {StatusCodes} from 'http-status-codes';
import {inject, injectable} from 'inversify';
import {Component} from '../shared/types/index.js';
import {STATIC_URL_PATH, UPLOAD_URL_PATH} from '../shared/constants/index.js';
import {Logger} from '../shared/libs/logger/index.js';
import {Config, RestSchema} from '../shared/libs/config/index.js';
import {DatabaseClient} from '../shared/libs/database-client/index.js';
import {Controller, ExceptionFilter, HttpError} from '../shared/libs/rest/index.js';
import {getMongoUri} from '../shared/helpers/index.js';
import {IdentifyUserMiddleware} from '../shared/modules/user/identify-user.middleware.js';
import {UserService} from '../shared/modules/user/user-service.interface.js';

@injectable()
export class RestApplication {
  private readonly server: Express = express();

  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
    @inject(Component.DatabaseClient) private readonly databaseClient: DatabaseClient,
    @inject(Component.ExceptionFilter) private readonly exceptionFilter: ExceptionFilter,
    @inject(Component.UserController) private readonly userController: Controller,
    @inject(Component.OfferController) private readonly offerController: Controller,
    @inject(Component.FavoriteController) private readonly favoriteController: Controller,
    @inject(Component.CommentController) private readonly commentController: Controller,
    @inject(Component.UserService) private readonly userService: UserService,
  ) {}

  private async initDatabase(): Promise<void> {
    const uri = getMongoUri(
      this.config.get('DB_USER'),
      this.config.get('DB_PASSWORD'),
      this.config.get('DB_HOST'),
      String(this.config.get('DB_PORT')),
      this.config.get('DB_NAME'),
    );
    await this.databaseClient.connect(uri);
  }

  private initMiddleware(): void {
    this.server.use(cors());
    this.server.use(express.json());
    this.server.use(STATIC_URL_PATH, express.static(fileURLToPath(new URL('../../static', import.meta.url)), {
      index: false,
    }));
    this.server.use(UPLOAD_URL_PATH, express.static(this.config.get('UPLOAD_DIRECTORY'), {
      index: false,
      setHeaders: (res) => res.setHeader('X-Content-Type-Options', 'nosniff'),
    }));
    const identifyUser = new IdentifyUserMiddleware(this.config.get('JWT_SECRET'), this.userService);
    this.server.use(asyncHandler(identifyUser.execute.bind(identifyUser)));
  }

  private initControllers(): void {
    this.server.use('/users', this.userController.router);
    this.server.use('/offers', this.offerController.router);
    this.server.use('/offers', this.commentController.router);
    this.server.use('/favorites', this.favoriteController.router);
  }

  private initExceptionFilters(): void {
    this.server.use((_req, _res, next) => next(new HttpError(StatusCodes.NOT_FOUND, 'Маршрут не найден')));
    this.server.use(this.exceptionFilter.catch.bind(this.exceptionFilter));
  }

  private async initServer(): Promise<void> {
    const server = this.server.listen(this.config.get('PORT'));
    await once(server, 'listening');
  }

  public async init(): Promise<void> {
    this.logger.info('Инициализация приложения');

    await this.initDatabase();
    this.logger.info('База данных инициализирована');

    this.initMiddleware();
    this.initControllers();
    this.initExceptionFilters();

    try {
      await this.initServer();
    } catch (error) {
      await this.databaseClient.disconnect();
      throw error;
    }
    this.logger.info(`Сервер запущен на http://localhost:${this.config.get('PORT')}`);
  }
}
