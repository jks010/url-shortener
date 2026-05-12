import { Injectable } from '@nestjs/common';

@Injectable()
export class Base62Service {
  private readonly ALPHABET =
    '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  private readonly base = this.ALPHABET.length;

  encode(num: number): string {
    if (num === 0) return this.ALPHABET[0];
    let text = '';
    while (num > 0) {
      text = this.ALPHABET[num % this.base] + text;
      num = Math.floor(num / this.base);
    }
    return text;
  }
}
