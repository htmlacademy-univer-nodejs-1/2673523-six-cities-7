import {IsDefined, IsNumber, Max, Min} from 'class-validator';
import {CoordinateLimit} from '../../../constants/index.js';

export class LocationDto {
  @IsDefined()
  @IsNumber()
  @Min(CoordinateLimit.Latitude.min)
  @Max(CoordinateLimit.Latitude.max)
  public latitude!: number;

  @IsDefined()
  @IsNumber()
  @Min(CoordinateLimit.Longitude.min)
  @Max(CoordinateLimit.Longitude.max)
  public longitude!: number;
}
