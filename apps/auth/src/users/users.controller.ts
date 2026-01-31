import {
    Body,
    Controller,
    Logger,
    Post,
    Inject,
    Get,
    UseGuards,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';
import { CurrentUser } from '@app/common/decorators/current-user.decorator';
import type { UserDocument } from './models/user.shema';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';

@Controller('users')
export class UsersController {
    private logger = new Logger(UsersController.name);

    constructor(
        @Inject()
        private userService: UsersService,
    ) {}

    @Post()
    async createUser(@Body() createUserDto: CreateUserDto) {
        this.logger.log('Creating a new user');
        return await this.userService.create(createUserDto);
    }

    @Get()
    @UseGuards(JwtAuthGuard)
    getUser(@CurrentUser() user: UserDocument) {
        return user;
    }
}
