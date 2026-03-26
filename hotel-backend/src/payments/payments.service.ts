import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import axios from 'axios';
import { Booking, BookingDocument } from '../bookings/schemas/booking.schema';

@Injectable()
export class PaymentsService {
  private stripe: Stripe | null = null;
  private paypalBase: string;

  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    private configService: ConfigService,
  ) {
    const stripeKey = configService.get<string>('STRIPE_SECRET_KEY');
    if (stripeKey) {
      this.stripe = new Stripe(stripeKey, { apiVersion: '2024-04-10' as any });
    }
    this.paypalBase =
      configService.get<string>('PAYPAL_MODE') === 'live'
        ? 'https://api-m.paypal.com'
        : 'https://api-m.sandbox.paypal.com';
  }

  // ─── IBAN ─────────────────────────────────────────────────────────────────

  getIbanDetails() {
    return {
      bankName:
        this.configService.get<string>('BANK_NAME') || 'Hotel Brilant Bank',
      iban:
        this.configService.get<string>('BANK_IBAN') ||
        'AL47 2121 1009 0000 0002 3569 8741',
      swift: this.configService.get<string>('BANK_SWIFT') || 'NBAABBBH',
      accountHolder: 'Hotel Brilant SH.P.K.',
      instructions:
        'Please use your Booking ID as the payment reference. Transfer must be completed within 48 hours to hold the reservation.',
    };
  }

  async confirmIbanPayment(bookingId: string, adminId: string) {
    const booking = await this.bookingModel.findByIdAndUpdate(
      bookingId,
      {
        paymentStatus: 'paid',
        'paymentDetails.confirmedBy': adminId,
        'paymentDetails.confirmedAt': new Date().toISOString(),
        'paymentDetails.method': 'iban',
      },
      { new: true },
    );
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  // ─── Stripe (Card) ────────────────────────────────────────────────────────

  async createCardPaymentIntent(bookingId: string) {
    if (!this.stripe) {
      throw new BadRequestException('Card payments are not configured. Please contact the hotel.');
    }
    const booking = await this.bookingModel.findById(bookingId);
    if (!booking) throw new NotFoundException('Booking not found');

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(booking.totalPrice * 100), // in cents
      currency: 'eur',
      metadata: { bookingId },
    });

    await this.bookingModel.findByIdAndUpdate(bookingId, {
      paymentMethod: 'card',
      'paymentDetails.stripePaymentIntentId': paymentIntent.id,
    });

    return { clientSecret: paymentIntent.client_secret };
  }

  async confirmCardPayment(bookingId: string, paymentIntentId: string) {
    if (!this.stripe) {
      throw new BadRequestException('Card payments are not configured.');
    }
    const intent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status === 'succeeded') {
      await this.bookingModel.findByIdAndUpdate(bookingId, {
        paymentStatus: 'paid',
        'paymentDetails.stripePaymentIntentId': paymentIntentId,
        'paymentDetails.confirmedAt': new Date().toISOString(),
      });
      return { success: true };
    }
    return { success: false, status: intent.status };
  }

  async handleStripeWebhook(payload: Buffer, signature: string) {
    if (!this.stripe) return;
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) return;

    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch {
      throw new BadRequestException('Invalid Stripe webhook signature');
    }

    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object as Stripe.PaymentIntent;
      const bookingId = intent.metadata?.bookingId;
      if (bookingId) {
        await this.bookingModel.findByIdAndUpdate(bookingId, {
          paymentStatus: 'paid',
          'paymentDetails.stripePaymentIntentId': intent.id,
        });
      }
    }

    if (event.type === 'payment_intent.payment_failed') {
      const intent = event.data.object as Stripe.PaymentIntent;
      const bookingId = intent.metadata?.bookingId;
      if (bookingId) {
        await this.bookingModel.findByIdAndUpdate(bookingId, { paymentStatus: 'failed' });
      }
    }
  }

  // ─── PayPal ───────────────────────────────────────────────────────────────

  private async getPayPalAccessToken(): Promise<string> {
    const clientId = this.configService.get<string>('PAYPAL_CLIENT_ID');
    const clientSecret = this.configService.get<string>('PAYPAL_CLIENT_SECRET');
    if (!clientId || !clientSecret) {
      throw new BadRequestException('PayPal is not configured. Please contact the hotel.');
    }
    const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const { data } = await axios.post(
      `${this.paypalBase}/v1/oauth2/token`,
      'grant_type=client_credentials',
      {
        headers: {
          Authorization: `Basic ${credentials}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );
    return data.access_token;
  }

  async createPayPalOrder(bookingId: string, frontendUrl: string) {
    const booking = await this.bookingModel.findById(bookingId);
    if (!booking) throw new NotFoundException('Booking not found');

    const token = await this.getPayPalAccessToken();
    const { data } = await axios.post(
      `${this.paypalBase}/v2/checkout/orders`,
      {
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: 'EUR',
              value: booking.totalPrice.toFixed(2),
            },
            custom_id: bookingId,
            description: `Booking #${bookingId} - Hotel Brilant`,
          },
        ],
        application_context: {
          return_url: `${frontendUrl}/payments/paypal/success?bookingId=${bookingId}`,
          cancel_url: `${frontendUrl}/payments/paypal/cancel?bookingId=${bookingId}`,
          brand_name: 'Hotel Brilant',
          landing_page: 'BILLING',
        },
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );

    const approvalUrl = data.links?.find((l: any) => l.rel === 'approve')?.href;
    await this.bookingModel.findByIdAndUpdate(bookingId, {
      paymentMethod: 'paypal',
      'paymentDetails.paypalOrderId': data.id,
    });

    return { orderId: data.id, approvalUrl };
  }

  async capturePayPalOrder(bookingId: string, orderId: string) {
    const token = await this.getPayPalAccessToken();
    const { data } = await axios.post(
      `${this.paypalBase}/v2/checkout/orders/${orderId}/capture`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      },
    );

    if (data.status === 'COMPLETED') {
      const captureId =
        data.purchase_units?.[0]?.payments?.captures?.[0]?.id ?? null;
      await this.bookingModel.findByIdAndUpdate(bookingId, {
        paymentStatus: 'paid',
        'paymentDetails.paypalOrderId': orderId,
        'paymentDetails.paypalCaptureId': captureId,
        'paymentDetails.confirmedAt': new Date().toISOString(),
      });
      return { success: true, status: data.status };
    }

    return { success: false, status: data.status };
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  findByPaymentStatus(status?: string) {
    const filter: Record<string, any> = {};
    if (status) filter.paymentStatus = status;
    return this.bookingModel
      .find(filter)
      .populate('userId', 'name email')
      .populate('roomId', 'name type')
      .sort({ createdAt: -1 });
  }
}
