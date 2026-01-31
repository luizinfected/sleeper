import Stripe from 'stripe';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NOTIFICATIONS_SERVICE } from '@app/common';
import { RpcException, type ClientProxy } from '@nestjs/microservices';
import { PaymentsCreateChargeDto } from '../dto/payment-charge-create.dto';

@Injectable()
export class PaymentsService {
    private readonly stripe: Stripe;
    constructor(
        private readonly configService: ConfigService,
        @Inject(NOTIFICATIONS_SERVICE)
        private readonly notificationService: ClientProxy,
    ) {
        this.stripe = new Stripe(
            this.configService.get('STRIPE_SECRET_KEY') as string,
        );
    }

    async create({ card, amount, email }: PaymentsCreateChargeDto) {
        try {
            let paymentIntent: Stripe.PaymentIntent;

            if (card.token && card?.token.startsWith('pm_')) {
                paymentIntent = await this.stripe.paymentIntents.create({
                    payment_method: card.token,
                    amount: Math.round(amount * 100),
                    currency: 'usd',
                    confirm: true,
                });
            } else {
                paymentIntent = await this.stripe.paymentIntents.create({
                    payment_method: 'pm_card_visa',
                    amount: Math.round(amount * 100),
                    currency: 'usd',
                    confirm: true,
                    automatic_payment_methods: {
                        enabled: true,
                        allow_redirects: 'never',
                    },
                });
            }

            this.notificationService.emit('notify_email', {
                email,
                text: `Your payment of $${amount} is completed sucessfuly!`,
            });

            return paymentIntent;
        } catch (err: any) {
            throw new RpcException(err.message || 'Stripe error');
        }
    }
}
