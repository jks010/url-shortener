import { IsString, IsUrl, MaxLength, MinLength } from 'class-validator';

export class UrlDto {
  @IsString({ message: 'Campo url é obrigatório.' })
  @IsUrl({}, { message: 'URL inválida.' })
  @MinLength(5, { message: 'Campo url min 5 caracteres.' })
  @MaxLength(2048, { message: 'Campo url max 2048 caracteres.' })
  url: string;
}

export class CreateUrlResponseDto {
  uuid: string;
  originalUrl: string;
  shortUrl: string;
}
