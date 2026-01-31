import {
    Injectable,
    Inject,
    Logger,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { ReservationsRepository } from './reservations.repository';
import { PAYMENT_SERVICE, type UserDto } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class ReservationsService {
    private readonly logger: Logger = new Logger(ReservationsService.name);

    constructor(
        private readonly reservationRepository: ReservationsRepository,
        @Inject(PAYMENT_SERVICE) private readonly paymentClient: ClientProxy,
    ) {}

    async create(
        createReservationDto: CreateReservationDto,
        { email, _id: userId }: UserDto,
    ) {
        try {
            console.log('createReservationDto', createReservationDto.charge);
            const paymentResponse = await lastValueFrom(
                this.paymentClient.send('create_charge', {
                    ...createReservationDto.charge,
                    email,
                }),
            );

            this.logger.log(
                `Payment response: ${JSON.stringify(paymentResponse)}`,
            );

            const reservation = await this.reservationRepository.create({
                ...createReservationDto,
                timestamp: new Date(),
                invoiceId: paymentResponse?.id,
                userId,
            });

            return reservation;
        } catch (err) {
            this.logger.error('Payment or reservation creation failed', err);

            const message = err?.message || 'Payment failed';
            const status = /card|payment|stripe|raw card/i.test(message)
                ? HttpStatus.PAYMENT_REQUIRED
                : HttpStatus.BAD_REQUEST;

            throw new HttpException(message, status);
        }
    }

    async findAll() {
        this.logger.log('Fetching all reservations');
        return await this.reservationRepository.findAll();
    }

    async findOne(_id: string) {
        this.logger.log(`Fetching reservation with id: ${_id}`);
        return await this.reservationRepository.findOne({ _id });
    }

    async update(_id: string, updateReservationDto: UpdateReservationDto) {
        return await this.reservationRepository.findOneAndUpdate(
            { _id },
            { $set: updateReservationDto },
        );
    }

    async remove(_id: string) {
        return await this.reservationRepository.findOneAndDelete({ _id });
    }
}
