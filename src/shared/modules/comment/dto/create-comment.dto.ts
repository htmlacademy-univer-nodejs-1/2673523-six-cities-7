import {Transform} from 'class-transformer';
import {IsInt, IsString, Length, Max, Min} from 'class-validator';
import {CommentLimit} from '../comment.constant.js';

export class CreateCommentDto {
  @Transform(({value}) => typeof value === 'string' ? value.trim() : value)
  @IsString()
  @Length(CommentLimit.Text.min, CommentLimit.Text.max)
  public text!: string;

  @IsInt()
  @Min(CommentLimit.Rating.min)
  @Max(CommentLimit.Rating.max)
  public rating!: number;
}

export type CreateCommentData = CreateCommentDto & {
  offerId: string;
  authorId: string;
};
