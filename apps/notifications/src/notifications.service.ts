import { Injectable } from '@nestjs/common';
import { NotifyEmailDto } from '../dto/notifyEmail.dto';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationsService {
    private readonly transporter: nodemailer.Transporter;
    constructor(private readonly configService: ConfigService) {
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                type: 'OAuth2',
                user: this.configService.get('SMTP_USER'),
                clientId: this.configService.get('GOOGLE_OAUTH_CLIENT_ID'),
                clientSecret: this.configService.get(
                    'GOOGLE_OAUTH_CLIENT_SECRET',
                ),
                refreshToken: this.configService.get('GOOGLE_REFRESH_TOKEN'),
            },
        });
    }

    notifyEmail({ email, text }: NotifyEmailDto) {
        console.log(email);
        return this.transporter.sendMail({
            from: this.configService.get('SMTP_USER'),
            to: email,
            subject: 'Reservation complete!',
            text,
        });
    }
}
