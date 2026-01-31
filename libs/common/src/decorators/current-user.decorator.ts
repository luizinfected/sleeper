import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import { UserDto } from '../dto/user.dto';

const getCurrentUserByContext = (context: ExecutionContext): UserDto => {
    return context.switchToHttp().getRequest().user;
};

export const CurrentUser = createParamDecorator(
    (_data: unknown, context: ExecutionContext) =>
        getCurrentUserByContext(context),
);
