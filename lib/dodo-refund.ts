export type DodoRefundLike = {
  refund_id?: string | null;
  payment_id: string;
  status?: string | null;
  is_partial?: boolean | null;
};

/** A partial refund alone must not take away access to a paid report. */
export async function shouldRevokeDodoRefund(
  refund: DodoRefundLike,
  getPaymentRefundStatus: (paymentId: string) => Promise<string | null | undefined>,
): Promise<boolean> {
  if (refund.status !== 'succeeded' || !refund.payment_id) return false;
  if (refund.is_partial === false) return true;
  // Older events may omit is_partial; multiple partial refunds can add up to
  // a full refund. In both cases use the provider's payment-level status.
  return (await getPaymentRefundStatus(refund.payment_id)) === 'full';
}
