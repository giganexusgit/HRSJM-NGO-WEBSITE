import { load, CashfreeInstance } from "@cashfreepayments/cashfree-js";

let cashfreeInstance: CashfreeInstance | null = null;

/**
 * Initializes and caches the Cashfree Web SDK instance
 */
export async function getCashfreeInstance(): Promise<CashfreeInstance | null> {
  if (typeof window === "undefined") {
    return null;
  }

  if (cashfreeInstance) {
    return cashfreeInstance;
  }

  const mode =
    process.env.NEXT_PUBLIC_CASHFREE_MODE?.toLowerCase() === "production"
      ? "production"
      : "sandbox";

  try {
    cashfreeInstance = await load({ mode });
    return cashfreeInstance;
  } catch (error) {
    console.error("Failed to load Cashfree Web SDK:", error);
    return null;
  }
}

export interface LaunchCashfreeOptions {
  paymentSessionId: string;
  redirectTarget?: "_modal" | "_self" | "_blank" | "_top";
}

/**
 * Launches the Cashfree checkout flow for a payment session.
 * Defaults to "_modal" for smooth inline popup checkout.
 * Provides automatic fallback to Cashfree hosted checkout page if SDK or modal cannot open.
 */
export async function launchCashfreeCheckout({
  paymentSessionId,
  redirectTarget = "_modal",
}: LaunchCashfreeOptions): Promise<any> {
  if (!paymentSessionId) {
    throw new Error("Missing Cashfree payment session ID.");
  }

  const isProd =
    process.env.NEXT_PUBLIC_CASHFREE_MODE?.toLowerCase() === "production";
  const checkoutDomain = isProd
    ? "https://payments.cashfree.com"
    : "https://payments-test.cashfree.com";

  try {
    const cashfree = await getCashfreeInstance();
    if (cashfree) {
      const result: any = await cashfree.checkout({
        paymentSessionId,
        redirectTarget,
      });

      // If user selected _self or result has error/redirect
      if (redirectTarget === "_self" && (!result || result.error)) {
        if (typeof window !== "undefined") {
          window.location.href = `${checkoutDomain}/order/#${encodeURIComponent(paymentSessionId)}`;
        }
      }

      return result;
    }
  } catch (sdkError) {
    console.warn("Cashfree Web SDK checkout error, redirecting to hosted checkout:", sdkError);
  }

  // Resilient fallback: Direct redirect to Cashfree hosted order page
  if (typeof window !== "undefined") {
    window.location.href = `${checkoutDomain}/order/#${encodeURIComponent(paymentSessionId)}`;
  }
}
