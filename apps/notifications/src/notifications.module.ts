import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { LoggerModule } from '@app/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import * as Joi from 'joi';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            validationSchema: Joi.object({
                TCP_PORT: Joi.number().required(),
                SMTP_USER: Joi.string().required(),
                GOOGLE_OAUTH_CLIENT_ID: Joi.string().required(),
                GOOGLE_OAUTH_CLIENT_SECRET: Joi.string().required(),
                GOOGLE_REFRESH_TOKEN: Joi.string().required(),
            }),
        }),
        LoggerModule,
    ],
    controllers: [NotificationsController],
    providers: [NotificationsService, ConfigService],
})
export class NotificationsModule {}
