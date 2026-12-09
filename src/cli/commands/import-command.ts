import chalk from 'chalk';
import {config} from 'dotenv';
import {nanoid} from 'nanoid';
import {Offer} from '../../shared/types/index.js';
import {DEFAULT_DB_PORT, getMongoUri} from '../../shared/helpers/index.js';
import {TsvOfferReader} from '../../shared/libs/file-reader/index.js';
import {ConsoleLogger, Logger} from '../../shared/libs/logger/index.js';
import {DatabaseClient, MongoDatabaseClient} from '../../shared/libs/database-client/index.js';
import {DefaultUserService, UserModel, UserService} from '../../shared/modules/user/index.js';
import {UserLimit} from '../../shared/modules/user/user.constant.js';
import {DefaultOfferService, OfferModel, OfferService} from '../../shared/modules/offer/index.js';
import {CommentModel} from '../../shared/modules/comment/index.js';
import {CliCommand} from './cli-command.interface.js';

export class ImportCommand implements CliCommand {
  public readonly name = '--import';

  private readonly logger: Logger = new ConsoleLogger();
  private readonly databaseClient: DatabaseClient = new MongoDatabaseClient(this.logger);
  private readonly userService: UserService = new DefaultUserService(this.logger, UserModel);
  private readonly offerService: OfferService = new DefaultOfferService(this.logger, OfferModel, CommentModel);

  private async saveOffer(offer: Offer, salt: string): Promise<void> {
    const user = await this.userService.findOrCreate({
      name: Array.from(offer.authorEmail.split('@')[0]).slice(0, UserLimit.Name.max).join(''),
      email: offer.authorEmail,
      password: nanoid(UserLimit.Password.max),
      type: 'regular',
    }, salt);

    await this.offerService.create({
      title: offer.title,
      description: offer.description,
      postDate: offer.postDate,
      city: offer.city,
      previewImage: offer.previewImage,
      photos: offer.photos,
      isPremium: offer.isPremium,
      rating: offer.rating,
      type: offer.type,
      roomsCount: offer.roomsCount,
      guestsCount: offer.guestsCount,
      price: offer.price,
      amenities: offer.amenities,
      authorId: user.id,
      location: offer.location,
    });
  }

  public async run(...args: string[]): Promise<void> {
    const [path, ...settings] = args;
    if (!path || (settings.length !== 0 && settings.length !== 5)) {
      throw new Error('Использование: --import <path>');
    }

    const {error} = config();
    if (error && (!('code' in error) || error.code !== 'ENOENT')) {
      throw new Error('Не удалось прочитать файл .env', {cause: error});
    }
    const [login, password, host, dbName, salt] = settings.length ? settings : [
      process.env.DB_USER, process.env.DB_PASSWORD, process.env.DB_HOST, process.env.DB_NAME, process.env.SALT,
    ];
    const port = process.env.DB_PORT ?? DEFAULT_DB_PORT;
    if (!login || !password || !host || !dbName || !salt || !port) {
      throw new Error('Для импорта задайте DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME и SALT');
    }

    await this.databaseClient.connect(getMongoUri(login, password, host, port, dbName));

    try {
      const reader = new TsvOfferReader(path);
      let imported = 0;

      for await (const offer of reader.read()) {
        await this.saveOffer(offer, salt);
        imported++;
      }

      console.info(chalk.green(`Импортировано предложений: ${chalk.bold(imported)}`));
    } finally {
      await this.databaseClient.disconnect();
    }
  }
}
