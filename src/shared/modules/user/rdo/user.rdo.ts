import {Expose, Transform} from 'class-transformer';
import {UserType} from '../../../types/index.js';
import {DEFAULT_AVATAR_URL} from '../user.constant.js';

export class UserRdo {
  @Expose()
  public id!: string;

  @Expose()
  public name!: string;

  @Expose()
  public email!: string;

  @Expose()
  @Transform(({value}) => value || DEFAULT_AVATAR_URL)
  public avatarUrl!: string;

  @Expose()
  public type!: UserType;
}
