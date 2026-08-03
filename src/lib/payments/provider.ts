// The single PaymentProvider contract. Swap MockProvider for Paystack /
// Flutterwave later without touching the giving/wallet code.

export type ChargeInput = {
  amount: bigint; // smallest unit (kobo)
  currency: string;
  email: string;
  reference: string;
  metadata?: Record<string, unknown>;
};

export type ChargeResult = {
  provider: string;
  reference: string;
  status: "SUCCESS" | "FAILED" | "PENDING";
  authorizationUrl?: string; // for hosted checkout (real providers)
};

export type TransferInput = {
  amount: bigint;
  currency: string;
  reference: string;
  bank?: { code: string; accountNumber: string; accountName: string };
};

export interface PaymentProvider {
  readonly name: string;
  initiatePayment(input: ChargeInput): Promise<ChargeResult>;
  verifyTransaction(reference: string): Promise<ChargeResult>;
  initiateTransfer(input: TransferInput): Promise<ChargeResult>;
}
