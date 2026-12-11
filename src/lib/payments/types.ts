import type { PaymentMethod, PaymentStatus } from "@prisma/client";

export interface PaymentMethodConfig {
  method: PaymentMethod;
  label: string;
  subtitle: string;
  enabled: boolean;
  requiresProof: boolean;
  isGatewayRedirect: boolean;
  instructions: string;
  accountDetails?: {
    title?: string;
    accountNumber?: string;
    bankName?: string;
    iban?: string;
  };
}

export interface PaymentInitInput {
  orderNumber: string;
  amountPkr: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentReference?: string;
  paymentProofUrl?: string;
}

export interface PaymentInitResult {
  initialPaymentStatus: PaymentStatus;
  redirectUrl?: string;
  reference?: string;
  message: string;
}

export interface PaymentAdapter {
  method: PaymentMethod;
  initializePayment(input: PaymentInitInput): Promise<PaymentInitResult>;
}
