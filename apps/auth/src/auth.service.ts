import { Injectable, Logger } from '@nestjs/common';
import { UserDocument } from './users/models/user.shema';
import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { TokenPayload } from './interfaces/token.payload';

@Injectable()
export class AuthService {
    constructor(
        private readonly configService: ConfigService,
        private readonly jwtService: JwtService,
        private readonly logger: Logger,
    ) {}

    login(user: UserDocument, response: Response) {
        const tokenExpiresIn: number | undefined =
            this.configService.get('JWT_EXPIRES_IN');

        if (!tokenExpiresIn)
            return this.logger.warn('JWT_EXPIRES_IN is not set in .env');

        const expires = new Date(Date.now() + tokenExpiresIn * 1000);

        const tokenPayload: TokenPayload = {
            userId: user._id.toHexString(),
            expiresMin: tokenExpiresIn / 60,
        };

        const token = this.jwtService.sign(tokenPayload);

        response.cookie('Authentication', token, {
            httpOnly: true,
            expires: expires,
        });
    }
}
