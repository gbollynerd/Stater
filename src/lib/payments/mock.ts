import type { PaymentProvider, ChargeInput, ChargeResult, TransferInput } from "./provider";

/**
 * MockProvider simulates a successful payment/transfer instantly.
 * It implements the same interface a Paystack/Flutterwave adapter will,
 * so the rest of the app is provider-agnostic.
 */
export class MockProvider implements PaymentProvider {
  readonly name = "mock";

  async initiatePayment(input: ChargeInput): Promise<ChargeResult> {
    return { provider: this.name, reference: input.reference, status: "SUCCESS" };
  }

  async verifyTransaction(reference: string): Promise<ChargeResult> {
    return { provider: this.name, reference, status: "SUCCESS" };
  }

  async initiateTransfer(input: TransferInput): Promise<ChargeResult> {
    return { provider: this.name, reference: input.reference, status: "SUCCESS" };
  }
}

export const paymentProvider: PaymentProvider = new MockProvider();

export function newReference(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
