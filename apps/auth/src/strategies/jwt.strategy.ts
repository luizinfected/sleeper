import { TokenPayload } from './../interfaces/token.payload';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    private readonly logger = new Logger(JwtStrategy.name);
    constructor(
        configService: ConfigService,
        private readonly userService: UsersService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([
                (request: any) =>
                    //Client-side have cookies || RCP requests has not, so need verify in the request body
                    request?.cookies?.Authentication || request?.Authentication,
            ]),
            secretOrKey: configService.get('JWT_SECRET') as string,
        });
    }

    async validate({ userId }: TokenPayload) {
        return await this.userService.getUser({ _id: userId });
    }
}
