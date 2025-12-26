const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const next = require("next");

// Define secrets from Google Cloud Secret Manager
const paypalClientId = defineSecret("PAYPAL_CLIENT_ID");
const paypalClientSecret = defineSecret("PAYPAL_CLIENT_SECRET");

const isDev = process.env.NODE_ENV !== "production";
const nextApp = next({
  dev: isDev,
  conf: { distDir: ".next" },
});
const handle = nextApp.getRequestHandler();

exports.nextServer = onRequest(
  {
    region: "us-central1",
    memory: "1GiB",
    timeoutSeconds: 60,
    secrets: [paypalClientId, paypalClientSecret],
  },
  async (req, res) => {
    // Secrets are automatically available as environment variables
    // process.env.PAYPAL_CLIENT_ID and process.env.PAYPAL_CLIENT_SECRET
    await nextApp.prepare();
    return handle(req, res);
  }
);
