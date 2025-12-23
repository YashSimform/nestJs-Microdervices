import { Injectable } from '@nestjs/common';
import { UserDocument } from '@app/common';
import { ConfigService } from '@nestjs/config';
import { Response } from 'express';
import { JwtService } from '@nestjs/jwt';
import { TokenPayload } from './interfaces/token-payload.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
  ) {}

  login(user: UserDocument, response: Response) {
    const tokenPayload: TokenPayload = {
      userId: String(user._id),
    };

    const jwtExpirationString =
      this.configService.get<string>('JWT_EXPIRATION');
    const jwtExpiration = jwtExpirationString
      ? Number(jwtExpirationString)
      : 3600;
    const maxAge = (isNaN(jwtExpiration) ? 3600 : jwtExpiration) * 1000;

    const token = this.jwtService.sign(tokenPayload);
    response.cookie('Authentication', token, {
      httpOnly: true,
      maxAge,
    });
  }
}
