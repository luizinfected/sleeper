import {
    Injectable,
    Inject,
    Logger,
    NotFoundException,
    UnauthorizedException,
    UnprocessableEntityException,
} from '@nestjs/common';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { GetUserDto } from './dto/get-user.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
    private readonly logger = new Logger(UsersService.name);
    constructor(
        @Inject()
        private readonly usersRepository: UsersRepository,
    ) {}
    async create(createUserDto: CreateUserDto) {
        const existUser = await this.usersRepository.findOne({
            email: createUserDto.email,
        });

        if (existUser) {
            this.logger.warn(
                `User creation failed. Email already exists: ${createUserDto.email}`,
            );
            throw new UnprocessableEntityException('User already exists');
        }
        this.logger.log(
            `Creating a new user with email: ${createUserDto.email}`,
        );
        return await this.usersRepository.create({
            ...createUserDto,
            password: await bcrypt.hash(createUserDto.password, 10),
        });
    }

    async verifyUser(email: string, password: string) {
        const user = await this.usersRepository.findOne({ email });

        if (!user) throw new NotFoundException('User not found');

        const passwordIsValid = await bcrypt.compare(password, user.password);

        if (!passwordIsValid) {
            throw new UnauthorizedException('Credentials are not valid');
        }

        return user;
    }

    async getUser(getUserDto: GetUserDto) {
        return await this.usersRepository.findOne({ _id: getUserDto._id });
    }
}
