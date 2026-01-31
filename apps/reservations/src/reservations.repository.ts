import { Injectable, Logger } from '@nestjs/common';
import { AbstractRepository } from '@app/common/database/abstract.repository';
import { ReservationDocument } from './models/reservation.schema';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class ReservationsRepository extends AbstractRepository<ReservationDocument> {
    protected readonly logger: Logger = new Logger(ReservationsRepository.name);

    constructor(
        @InjectModel(ReservationDocument.name)
        reservationModel: Model<ReservationDocument>,
    ) {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-call
        super(reservationModel);
    }
}
