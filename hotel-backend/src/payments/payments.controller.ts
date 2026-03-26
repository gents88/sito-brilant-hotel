import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  Request,
  Res,
  UseGuards,
  Req,
  Headers,
} from '@nestjs/common';
import { Response } from 'express';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { ConfigService } from '@nestjs/config';

@Controller('payments')
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly configService: ConfigService,
  ) {}

  // ─── IBAN ─────────────────────────────────────────────────────────────────

  @Get('iban/details')
  getIbanDetails() {
    return this.paymentsService.getIbanDetails();
  }

  @Patch('iban/:bookingId/confirm')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  confirmIban(@Param('bookingId') bookingId: string, @Request() req) {
    return this.paymentsService.confirmIbanPayment(bookingId, req.user._id.toString());
  }

  // ─── Stripe (Card) ────────────────────────────────────────────────────────

  @Post('card/create-intent')
  @UseGuards(JwtAuthGuard)
  createCardIntent(@Body('bookingId') bookingId: string) {
    return this.paymentsService.createCardPaymentIntent(bookingId);
  }

  @Post('card/confirm')
  @UseGuards(JwtAuthGuard)
  confirmCard(
    @Body('bookingId') bookingId: string,
    @Body('paymentIntentId') paymentIntentId: string,
  ) {
    return this.paymentsService.confirmCardPayment(bookingId, paymentIntentId);
  }

  /**
   * Stripe webhook — must receive raw body.
   * NestJS app must be created with { rawBody: true }.
   */
  @Post('stripe/webhook')
  async stripeWebhook(
    @Req() req: any,
    @Headers('stripe-signature') signature: string,
  ) {
    await this.paymentsService.handleStripeWebhook(req.rawBody, signature);
    return { received: true };
  }

  // ─── PayPal ───────────────────────────────────────────────────────────────

  @Post('paypal/create')
  @UseGuards(JwtAuthGuard)
  createPaypalOrder(@Body('bookingId') bookingId: string) {
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') || 'http://localhost:4200';
    return this.paymentsService.createPayPalOrder(bookingId, frontendUrl);
  }

  @Post('paypal/capture')
  @UseGuards(JwtAuthGuard)
  capturePaypal(
    @Body('bookingId') bookingId: string,
    @Body('orderId') orderId: string,
  ) {
    return this.paymentsService.capturePayPalOrder(bookingId, orderId);
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  @Get('admin/list')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  listByStatus(@Query('status') status: string) {
    return this.paymentsService.findByPaymentStatus(status);
  }
}
