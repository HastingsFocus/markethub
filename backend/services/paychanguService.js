
const PAYCHANGU_BASE_URL = "https://api.paychangu.com";

const getHeaders = () => {
  if (!process.env.PAYCHANGU_SECRET_KEY) {
    throw new Error("PAYCHANGU_SECRET_KEY is not configured.");
  }

  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.PAYCHANGU_SECRET_KEY}`,
  };
};

const parseResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.message || `PayChangu request failed (${response.status}).`
    );
  }

  return data;
};

export const initiatePayChanguCheckout = async ({
  amount,
  txRef,
  customer,
  callbackUrl,
  returnUrl,
}) => {
  const nameParts = customer.fullName.trim().split(/\s+/);
  const firstName = nameParts.shift() || "Customer";
  const lastName = nameParts.join(" ") || " ";

  const response = await fetch(`${PAYCHANGU_BASE_URL}/payment`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({
      amount: String(amount),
      currency: "MWK",
      tx_ref: txRef,
      first_name: firstName,
      last_name: lastName,
      email: customer.email,
      callback_url: callbackUrl,
      return_url: returnUrl,
      customization: {
        title: "MarketHub Order",
        description: "Payment for your MarketHub purchase",
      },
      meta: {
        platform: "MarketHub",
        tx_ref: txRef,
      },
    }),
  });

  const data = await parseResponse(response);

  if (data.status !== "success" || !data.data?.checkout_url) {
    throw new Error("PayChangu did not return a valid checkout URL.");
  }

  return data;
};

export const verifyPayChanguTransaction = async (txRef) => {
  if (!txRef) {
    throw new Error("Transaction reference is required.");
  }

  const response = await fetch(
    `${PAYCHANGU_BASE_URL}/verify-payment/${encodeURIComponent(txRef)}`,
    {
      method: "GET",
      headers: getHeaders(),
    }
  );

  return parseResponse(response);
};
