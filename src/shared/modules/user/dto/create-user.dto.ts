import {Transform} from 'class-transformer';
import {IsEmail, IsIn, IsString, Length, Matches, ValidateIf} from 'class-validator';
import {UserType} from '../../../types/index.js';
import {USER_TYPES, UserLimit} from '../user.constant.js';

export class CreateUserDto {
  @Transform(({value}) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(UserLimit.Name.min, UserLimit.Name.max)
  public name!: string;

  @IsEmail()
  public email!: string;

  @ValidateIf((_object, value) => value !== undefined)
  @Matches(/\.(jpe?g|png)$/i, {message: 'avatarUrl должен указывать на изображение .jpg или .png'})
  public avatarUrl?: string;

  @IsString()
  @Length(UserLimit.Password.min, UserLimit.Password.max)
  public password!: string;

  @IsIn(USER_TYPES)
  public type!: UserType;
}
