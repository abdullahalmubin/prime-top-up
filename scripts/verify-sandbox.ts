// Sandbox-only connectivity check against aamarPay's public test store.
// It creates a TEST transaction with dummy data. No real money moves and no
// game currency is delivered. Refuses to run in live mode.
import { AamarPayGateway } from '../src/lib/gateways/aamarpay';

async function main() {
  if (process.env.PAYMENT_ENV === 'live') {
    throw new Error('এই স্ক্রিপ্ট কেবল স্যান্ডবক্সে চলবে।');
  }

  const gateway = new AamarPayGateway({
    storeId: process.env.AAMARPAY_STORE_ID ?? 'aamarpaytest',
    signatureKey: process.env.AAMARPAY_SIGNATURE_KEY ?? '',
    env: 'sandbox',
  });

  const tranId = `PTUSMOKE${Date.now().toString(36).toUpperCase()}`.slice(0, 30);
  const base = 'https://example.invalid';

  const result = await gateway.initPayment({
    tranId,
    amountPoisha: 1000,
    currency: 'BDT',
    description: 'Prime Top Up sandbox connectivity check',
    customerName: 'Sandbox Test',
    customerEmail: 'sandbox@example.invalid',
    customerPhone: '01700000000',
    successUrl: `${base}/api/payments/aamarpay/callback?outcome=success`,
    failUrl: `${base}/api/payments/aamarpay/callback?outcome=fail`,
    cancelUrl: `${base}/api/payments/aamarpay/callback?outcome=cancel`,
    ipnUrl: `${base}/api/payments/aamarpay/ipn`,
  });

  console.log(`tran_id: ${tranId}`);
  console.log(`init ok: ${result.ok}`);
  if (result.ok) {
    console.log('gateway returned a hosted payment URL (sandbox).');
    const check = await gateway.verifyTransaction({ tranId });
    console.log(`unpaid transaction verified flag: ${check.verified} (expected false)`);
    console.log(`search API tran_id echoed: ${check.tranId || '(empty)'}`);
  } else {
    console.log(`reason: ${result.reason}`);
    console.log(JSON.stringify(result.raw));
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
