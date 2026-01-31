import { Controller, UsePipes, ValidationPipe } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import type { PaymentsCreateChargeDto } from '../dto/payment-charge-create.dto';

@Controller()
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) {}

    @MessagePattern('create_charge')
    @UsePipes(new ValidationPipe())
    async createCharge(@Payload() data: PaymentsCreateChargeDto) {
        return this.paymentsService.create(data);
    }
}
