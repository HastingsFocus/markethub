
const PAYCHANGU_BASE_URL = "https://api.paychangu.com";
const REQUEST_TIMEOUT = 15000;

// Authentication headers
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

// Parse PayChangu responses and handle API errors
const parseResponse = async (response) => {
  const responseText = await response.text();

  let data = {};

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error("PayChangu returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(
      data.message ||
        `PayChangu request failed with status ${response.status}.`
    );
  }

  return data;
};

// Make requests with a timeout
const makePayChanguRequest = async (url, options) => {
  try {
    const response = await fetch(url, {
      ...options,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    });

    return await parseResponse(response);
  } catch (error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") {
      throw new Error("PayChangu request timed out. Please try again.");
    }

    throw error;
  }
};

// Initiate hosted checkout
export const initiatePayChanguCheckout = async ({
  amount,
  txRef,
  customer,
  callbackUrl,
  returnUrl,
}) => {
  if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
    throw new Error("A valid payment amount is required.");
  }

  if (!txRef) {
    throw new Error("Transaction reference is required.");
  }

  if (!customer?.fullName || !customer?.email) {
    throw new Error("Valid customer information is required.");
  }

  if (!callbackUrl || !returnUrl) {
    throw new Error("PayChangu callback and return URLs are required.");
  }

  const nameParts = customer.fullName.trim().split(/\s+/);

  const firstName = nameParts.shift() || "Customer";
  const lastName = nameParts.join(" ");

  const payload = {
    amount: String(amount),
    currency: "MWK",
    tx_ref: txRef,
    first_name: firstName,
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
  };

  // PayChangu treats last_name as optional.
  if (lastName) {
    payload.last_name = lastName;
  }

  const data = await makePayChanguRequest(
    `${PAYCHANGU_BASE_URL}/payment`,
    {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(payload),
    }
  );

  if (data.status !== "success" || !data.data?.checkout_url) {
    throw new Error(
      data.message || "PayChangu did not return a valid checkout URL."
    );
  }

  // Only accept secure hosted checkout URLs.
  let checkoutUrl;

  try {
    checkoutUrl = new URL(data.data.checkout_url);
  } catch {
    throw new Error("PayChangu returned an invalid checkout URL.");
  }

  if (checkoutUrl.protocol !== "https:") {
    throw new Error("PayChangu returned an insecure checkout URL.");
  }

  return data;
};

// Verify transaction directly with PayChangu
export const verifyPayChanguTransaction = async (txRef) => {
  if (!txRef || typeof txRef !== "string") {
    throw new Error("A valid transaction reference is required.");
  }

  return makePayChanguRequest(
    `${PAYCHANGU_BASE_URL}/verify-payment/${encodeURIComponent(txRef)}`,
    {
      method: "GET",
      headers: getHeaders(),
    }
  );
};
