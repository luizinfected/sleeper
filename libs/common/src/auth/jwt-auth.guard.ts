import {
    CanActivate,
    Injectable,
    ExecutionContext,
    Inject,
    Logger,
} from '@nestjs/common';
import { map, tap, Observable, catchError, of } from 'rxjs';
import { AUTH_SERVICE } from '../constants/service';
import { ClientProxy } from '@nestjs/microservices';
import type { UserDto } from '../dto/user.dto';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    private readonly logger = new Logger();
    constructor(
        @Inject(AUTH_SERVICE) private readonly authClient: ClientProxy,
    ) {}

    canActivate(
        context: ExecutionContext,
    ): boolean | Promise<boolean> | Observable<boolean> {
        const jwt = context.switchToHttp().getRequest().cookies?.Authentication;

        if (!jwt) {
            this.logger.warn('Jwt token not found in request');
            return false;
        }

        const message = this.authClient
            .send<UserDto>('authenticate', {
                Authentication: jwt,
            })
            .pipe(
                tap((res) => {
                    context.switchToHttp().getRequest().user = res;
                }),
                map(() => true),
                catchError(() => of(false)),
            );
        return message;
    }
}
