import { AppError } from "../middleware/error.js";

const sandbox = process.env.SSLCOMMERZ_SANDBOX !== "false";
const BASE = sandbox ? "https://sandbox.sslcommerz.com" : "https://securepay.sslcommerz.com";

function credentials() {
  const storeId = process.env.SSLCOMMERZ_STORE_ID;
  const storePassword = process.env.SSLCOMMERZ_STORE_PASSWORD;

  if (!storeId || !storePassword) {
    throw new AppError(500, "Payments are not configured");
  }

  return { storeId, storePassword };
}

const serverUrl = () => process.env.SERVER_URL ?? `http://localhost:${process.env.PORT ?? 5000}`;

type SessionInput = {
  transactionId: string;
  amountPaisa: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  productName: string;
};

// asks SSLCommerz for a payment session, and returns the page to send the customer to
export async function createPaymentSession(input: SessionInput) {
  const { storeId, storePassword } = credentials();
  const base = serverUrl();

  const body = new URLSearchParams({
    store_id: storeId,
    store_passwd: storePassword,
    total_amount: (input.amountPaisa / 100).toFixed(2),
    currency: "BDT",
    tran_id: input.transactionId,
    success_url: `${base}/api/payments/success`,
    fail_url: `${base}/api/payments/fail`,
    cancel_url: `${base}/api/payments/cancel`,
    ipn_url: `${base}/api/payments/ipn`,
    cus_name: input.customerName,
    cus_email: input.customerEmail,
    cus_add1: input.address,
    cus_city: input.city,
    cus_country: "Bangladesh",
    cus_phone: input.customerPhone,
    shipping_method: "NO",
    product_name: input.productName,
    product_category: "Service",
    product_profile: "non-physical-goods",
  });

  let result: { status?: string; GatewayPageURL?: string; failedreason?: string };

  try {
    const response = await fetch(`${BASE}/gwprocess/v4/api.php`, { method: "POST", body });
    result = (await response.json()) as typeof result;
  } catch {
    throw new AppError(502, "Could not reach the payment gateway. Please try again.");
  }

  if (result.status !== "SUCCESS" || !result.GatewayPageURL) {
    console.error("SSLCommerz session failed:", result.failedreason);
    throw new AppError(502, "The payment gateway refused the request. Please try again.");
  }

  return { gatewayUrl: result.GatewayPageURL };
}

export type Validation = {
  status?: string;
  tran_id?: string;
  val_id?: string;
  amount?: string;
  currency_type?: string;
  bank_tran_id?: string;
  card_type?: string;
};

// asks SSLCommerz itself whether a payment is real; never rely on what the browser sent
export async function validatePayment(valId: string): Promise<Validation | null> {
  const { storeId, storePassword } = credentials();

  const url = new URL(`${BASE}/validator/api/validationserverAPI.php`);
  url.searchParams.set("val_id", valId);
  url.searchParams.set("store_id", storeId);
  url.searchParams.set("store_passwd", storePassword);
  url.searchParams.set("v", "1");
  url.searchParams.set("format", "json");

  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return (await response.json()) as Validation;
  } catch {
    return null;
  }
}

export const isPaidStatus = (status?: string) => status === "VALID" || status === "VALIDATED";

// compares the gateway's amount with ours, in paisa
export const amountMatches = (amount: string | undefined, paisa: number) =>
  amount !== undefined && Math.round(Number(amount) * 100) === paisa;