import { Controller, ValidationPipe, UsePipes } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { EventPattern, Payload } from '@nestjs/microservices';
import { NotifyEmailDto } from '../dto/notifyEmail.dto';

@Controller()
export class NotificationsController {
    constructor(private readonly notificationsService: NotificationsService) {}

    @EventPattern('notify_email')
    @UsePipes(new ValidationPipe())
    notifyEmail(@Payload() data: NotifyEmailDto) {
        return this.notificationsService.notifyEmail(data);
    }
}
