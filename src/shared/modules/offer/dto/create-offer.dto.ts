import {Transform, Type} from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsObject,
  IsString,
  Length,
  Matches,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {Amenity, City, HousingType} from '../../../types/index.js';
import {AMENITIES, CITIES, HOUSING_TYPES, OFFER_PHOTOS_COUNT, OfferLimit} from '../../../constants/index.js';
import {LocationDto} from './location.dto.js';

const IMAGE_REFERENCE_PATTERN = /^\S+$/;

export class CreateOfferDto {
  @Transform(({value}) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(OfferLimit.Title.min, OfferLimit.Title.max)
  public title!: string;

  @Transform(({value}) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(OfferLimit.Description.min, OfferLimit.Description.max)
  public description!: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsDateString({strict: true, strictSeparator: true})
  @Matches(/T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/)
  public postDate?: string;

  @IsIn(CITIES)
  public city!: City;

  @IsString()
  @Matches(IMAGE_REFERENCE_PATTERN)
  public previewImage!: string;

  @IsArray()
  @ArrayMinSize(OFFER_PHOTOS_COUNT)
  @ArrayMaxSize(OFFER_PHOTOS_COUNT)
  @IsString({each: true})
  @Matches(IMAGE_REFERENCE_PATTERN, {each: true})
  public photos!: string[];

  @IsBoolean()
  public isPremium!: boolean;

  @IsIn(HOUSING_TYPES)
  public type!: HousingType;

  @IsInt()
  @Min(OfferLimit.Rooms.min)
  @Max(OfferLimit.Rooms.max)
  public roomsCount!: number;

  @IsInt()
  @Min(OfferLimit.Guests.min)
  @Max(OfferLimit.Guests.max)
  public guestsCount!: number;

  @IsInt()
  @Min(OfferLimit.Price.min)
  @Max(OfferLimit.Price.max)
  public price!: number;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsIn(AMENITIES, {each: true})
  public amenities!: Amenity[];

  @IsObject()
  @ValidateNested()
  @Type(() => LocationDto)
  public location!: LocationDto;
}

export type CreateOfferData = Omit<CreateOfferDto, 'postDate'> & {
  authorId: string;
  postDate?: Date;
  rating?: number;
};
