import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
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

  // ─── Controlli comuni ─────────────────────────────────────────────────────

  /**
   * Restituisce la prenotazione solo se appartiene all'utente loggato
   * (un admin può operare su tutte). Evita che un utente paghi o confermi
   * pagamenti su prenotazioni altrui.
   */
  private async getOwnedBooking(
    bookingId: string,
    user: { _id: any; role?: string },
  ): Promise<BookingDocument> {
    if (!Types.ObjectId.isValid(bookingId)) {
      throw new BadRequestException('Invalid booking id');
    }
    const booking = await this.bookingModel.findById(bookingId);
    if (!booking) throw new NotFoundException('Booking not found');
    const isOwner = booking.userId?.toString() === user._id.toString();
    if (!isOwner && user.role !== 'admin') {
      throw new ForbiddenException('You cannot pay for this booking');
    }
    return booking;
  }

  private toCents(amount: number): number {
    return Math.round(amount * 100);
  }

  // ─── IBAN ─────────────────────────────────────────────────────────────────

  getIbanDetails() {
    const iban = this.configService.get<string>('BANK_IBAN');
    if (!iban) {
      // Mai mostrare ai clienti un IBAN di esempio: se non è configurato, il bonifico non è disponibile.
      throw new ServiceUnavailableException('Bank transfer is not configured');
    }
    return {
      bankName: this.configService.get<string>('BANK_NAME') || '',
      iban,
      swift: this.configService.get<string>('BANK_SWIFT') || '',
      accountHolder: this.configService.get<string>('BANK_ACCOUNT_HOLDER') || '',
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

  async createCardPaymentIntent(bookingId: string, user: { _id: any; role?: string }) {
    if (!this.stripe) {
      throw new BadRequestException('Card payments are not configured. Please contact the hotel.');
    }
    const booking = await this.getOwnedBooking(bookingId, user);
    if (booking.paymentStatus === 'paid') {
      throw new BadRequestException('Booking already paid');
    }

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: this.toCents(booking.totalPrice), // in cents
      currency: 'eur',
      metadata: { bookingId },
    });

    await this.bookingModel.findByIdAndUpdate(bookingId, {
      paymentMethod: 'card',
      'paymentDetails.stripePaymentIntentId': paymentIntent.id,
    });

    return { clientSecret: paymentIntent.client_secret };
  }

  async confirmCardPayment(
    bookingId: string,
    paymentIntentId: string,
    user: { _id: any; role?: string },
  ) {
    if (!this.stripe) {
      throw new BadRequestException('Card payments are not configured.');
    }
    const booking = await this.getOwnedBooking(bookingId, user);
    if (booking.paymentStatus === 'paid') {
      return { success: true, alreadyPaid: true };
    }
    if (typeof paymentIntentId !== 'string' || !paymentIntentId.startsWith('pi_')) {
      throw new BadRequestException('Invalid payment intent');
    }

    const intent = await this.stripe.paymentIntents.retrieve(paymentIntentId);

    // L'intent deve essere quello creato per QUESTA prenotazione e per l'importo giusto.
    if (intent.metadata?.bookingId !== bookingId) {
      throw new BadRequestException('Payment does not belong to this booking');
    }
    if (intent.amount !== this.toCents(booking.totalPrice) || intent.currency !== 'eur') {
      throw new BadRequestException('Payment amount does not match the booking');
    }

    if (intent.status === 'succeeded') {
      await this.bookingModel.updateOne(
        { _id: bookingId, paymentStatus: { $ne: 'paid' } },
        {
          paymentStatus: 'paid',
          'paymentDetails.stripePaymentIntentId': paymentIntentId,
          'paymentDetails.confirmedAt': new Date().toISOString(),
        },
      );
      return { success: true };
    }
    return { success: false, status: intent.status };
  }

  async handleStripeWebhook(payload: Buffer, signature: string) {
    if (!this.stripe) {
      throw new ServiceUnavailableException('Stripe is not configured');
    }
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      // Senza segreto non si può verificare la firma: meglio rifiutare che ignorare in silenzio.
      throw new ServiceUnavailableException('Stripe webhook secret is not configured');
    }

    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch {
      throw new BadRequestException('Invalid Stripe webhook signature');
    }

    if (event.type === 'payment_intent.succeeded') {
      const intent = event.data.object as Stripe.PaymentIntent;
      const bookingId = intent.metadata?.bookingId;
      if (bookingId && Types.ObjectId.isValid(bookingId)) {
        const booking = await this.bookingModel.findById(bookingId);
        // Segna come pagata solo se l'importo versato coincide con quello della prenotazione.
        if (
          booking &&
          booking.paymentStatus !== 'paid' &&
          intent.amount_received === this.toCents(booking.totalPrice)
        ) {
          await this.bookingModel.updateOne(
            { _id: bookingId, paymentStatus: { $ne: 'paid' } },
            {
              paymentStatus: 'paid',
              'paymentDetails.stripePaymentIntentId': intent.id,
            },
          );
        }
      }
    }

    if (event.type === 'payment_intent.payment_failed') {
      const intent = event.data.object as Stripe.PaymentIntent;
      const bookingId = intent.metadata?.bookingId;
      if (bookingId && Types.ObjectId.isValid(bookingId)) {
        // Non declassare una prenotazione già pagata.
        await this.bookingModel.updateOne(
          { _id: bookingId, paymentStatus: { $ne: 'paid' } },
          { paymentStatus: 'failed' },
        );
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

  async createPayPalOrder(
    bookingId: string,
    frontendUrl: string,
    user: { _id: any; role?: string },
  ) {
    const booking = await this.getOwnedBooking(bookingId, user);
    if (booking.paymentStatus === 'paid') {
      throw new BadRequestException('Booking already paid');
    }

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

  async capturePayPalOrder(
    bookingId: string,
    orderId: string,
    user: { _id: any; role?: string },
  ) {
    const booking = await this.getOwnedBooking(bookingId, user);
    if (booking.paymentStatus === 'paid') {
      return { success: true, status: 'COMPLETED', alreadyPaid: true };
    }
    // L'ordine deve essere proprio quello creato dal server per questa prenotazione.
    if (!orderId || booking.paymentDetails?.paypalOrderId !== orderId) {
      throw new BadRequestException('Order does not belong to this booking');
    }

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
      const unit = data.purchase_units?.[0];
      const capture = unit?.payments?.captures?.[0];
      // L'importo incassato deve coincidere con quello della prenotazione.
      if (
        unit?.custom_id !== bookingId ||
        capture?.amount?.currency_code !== 'EUR' ||
        Number(capture?.amount?.value) !== Number(booking.totalPrice.toFixed(2))
      ) {
        throw new BadRequestException('Captured payment does not match the booking');
      }
      await this.bookingModel.updateOne(
        { _id: bookingId, paymentStatus: { $ne: 'paid' } },
        {
          paymentStatus: 'paid',
          'paymentDetails.paypalOrderId': orderId,
          'paymentDetails.paypalCaptureId': capture?.id ?? null,
          'paymentDetails.confirmedAt': new Date().toISOString(),
        },
      );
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
