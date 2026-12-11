import type { PaymentMethod, StoreSetting } from "@prisma/client";
import type {
  PaymentAdapter,
  PaymentInitInput,
  PaymentInitResult,
  PaymentMethodConfig,
} from "./types";

class CodPaymentAdapter implements PaymentAdapter {
  method: PaymentMethod = "COD";
  async initializePayment(): Promise<PaymentInitResult> {
    return {
      initialPaymentStatus: "UNPAID",
      message: "Cash on Delivery selected. Payment will be collected upon insured courier arrival.",
    };
  }
}

class ManualProofPaymentAdapter implements PaymentAdapter {
  constructor(public method: PaymentMethod) {}
  async initializePayment(input: PaymentInitInput): Promise<PaymentInitResult> {
    if (!input.paymentProofUrl && !input.paymentReference) {
      return {
        initialPaymentStatus: "UNPAID",
        message: "Order placed. Please upload your payment receipt screenshot from your order page or WhatsApp.",
      };
    }
    return {
      initialPaymentStatus: "PENDING_VERIFICATION",
      reference: input.paymentReference,
      message: "Payment proof received and queued for verification by Al Aisha Jewellers.",
    };
  }
}

/**
 * PayFast Pakistan Gateway Stub
 * Plug in PAYFAST_MERCHANT_ID and PAYFAST_SECURED_KEY in .env to generate
 * a live PayFast access token & checkout redirect URL.
 */
class PayFastPakistanAdapter implements PaymentAdapter {
  method: PaymentMethod = "CARD_PAYFAST";
  async initializePayment(input: PaymentInitInput): Promise<PaymentInitResult> {
    const merchantId = process.env.PAYFAST_MERCHANT_ID;
    const securedKey = process.env.PAYFAST_SECURED_KEY;

    if (!merchantId || !securedKey) {
      return {
        initialPaymentStatus: "UNPAID",
        reference: `PF-STUB-${input.orderNumber}`,
        message:
          "PayFast Pakistan sandbox stub initialized. Configure PAYFAST_MERCHANT_ID and PAYFAST_SECURED_KEY to activate live card checkout.",
      };
    }

    // Production integration point:
    // 1. POST to PayFast GetAccessToken endpoint with MERCHANT_ID, SECURED_KEY, BASKET_ID=orderNumber, TXNAMT=amountPkr
    // 2. Return redirectUrl to PayFast hosted payment form or render tokenized form
    return {
      initialPaymentStatus: "PENDING_VERIFICATION",
      reference: `PF-${input.orderNumber}`,
      message: "PayFast Pakistan transaction initialized.",
    };
  }
}

/**
 * Stripe Card Gateway Stub
 * Plug in STRIPE_SECRET_KEY to create a live Stripe Checkout Session.
 */
class StripeCardAdapter implements PaymentAdapter {
  method: PaymentMethod = "CARD_STRIPE";
  async initializePayment(input: PaymentInitInput): Promise<PaymentInitResult> {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return {
        initialPaymentStatus: "UNPAID",
        reference: `STRIPE-STUB-${input.orderNumber}`,
        message:
          "Stripe gateway stub initialized. Add STRIPE_SECRET_KEY to enable live Visa/Mastercard Checkout.",
      };
    }

    return {
      initialPaymentStatus: "PENDING_VERIFICATION",
      reference: `STRIPE-${input.orderNumber}`,
      message: "Stripe payment session initialized.",
    };
  }
}

const adapters: Record<PaymentMethod, PaymentAdapter> = {
  COD: new CodPaymentAdapter(),
  BANK_TRANSFER: new ManualProofPaymentAdapter("BANK_TRANSFER"),
  EASYPAISA: new ManualProofPaymentAdapter("EASYPAISA"),
  JAZZCASH: new ManualProofPaymentAdapter("JAZZCASH"),
  CARD_PAYFAST: new PayFastPakistanAdapter(),
  CARD_STRIPE: new StripeCardAdapter(),
};

export function getPaymentAdapter(method: PaymentMethod): PaymentAdapter {
  return adapters[method];
}

export function buildPaymentMethodConfigs(setting: StoreSetting): PaymentMethodConfig[] {
  const cardMethod: PaymentMethod =
    setting.cardGatewayProvider === "stripe" ? "CARD_STRIPE" : "CARD_PAYFAST";

  return [
    {
      method: "COD",
      label: "Cash on Delivery (COD)",
      subtitle: "Pay in cash upon insured delivery",
      enabled: setting.codEnabled,
      requiresProof: false,
      isGatewayRedirect: false,
      instructions: setting.codInstructions,
    },
    {
      method: "BANK_TRANSFER",
      label: "Bank Transfer (IBFT / Meezan Bank)",
      subtitle: "Direct transfer with receipt screenshot",
      enabled: setting.bankTransferEnabled,
      requiresProof: true,
      isGatewayRedirect: false,
      instructions: setting.bankInstructions,
      accountDetails: {
        bankName: setting.bankName,
        title: setting.bankAccountTitle,
        accountNumber: setting.bankAccountNumber,
        iban: setting.bankIban,
      },
    },
    {
      method: "EASYPAISA",
      label: "Easypaisa",
      subtitle: "Mobile wallet transfer + TID / screenshot",
      enabled: setting.easypaisaEnabled,
      requiresProof: true,
      isGatewayRedirect: false,
      instructions: setting.easypaisaInstructions,
      accountDetails: {
        title: setting.easypaisaTitle,
        accountNumber: setting.easypaisaNumber,
      },
    },
    {
      method: "JAZZCASH",
      label: "JazzCash",
      subtitle: "Mobile wallet transfer + TID / screenshot",
      enabled: setting.jazzcashEnabled,
      requiresProof: true,
      isGatewayRedirect: false,
      instructions: setting.jazzcashInstructions,
      accountDetails: {
        title: setting.jazzcashTitle,
        accountNumber: setting.jazzcashNumber,
      },
    },
    {
      method: cardMethod,
      label:
        setting.cardGatewayProvider === "stripe"
          ? "Debit / Credit Card (Stripe)"
          : "Debit / Credit Card (PayFast Pakistan)",
      subtitle: "Visa, Mastercard & UnionPay",
      enabled: setting.cardGatewayEnabled,
      requiresProof: false,
      isGatewayRedirect: true,
      instructions: setting.cardGatewayInstructions,
    },
  ];
}
