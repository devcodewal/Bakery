---
description: How to set up Ngrok for testing Xendit Webhooks locally
---

# Setup Ngrok for Xendit Webhooks

Since Xendit cannot send webhooks (notifications) to your `localhost`, we need to use **Ngrok** to create a public tunnel to your local server.

## 1. Install & Run Ngrok

1.  **Download Ngrok**: If you haven't, download it from [ngrok.com](https://ngrok.com/download).
2.  **Get Authtoken**:
    -   Login to [dashboard.ngrok.com](https://dashboard.ngrok.com).
    -   Go to **Your Authtoken**.
    -   Copy the token.
3.  **Configure Authtoken**:
    Run this command in your terminal (paste your actual token):
    ```bash
    ngrok config add-authtoken YOUR_TOKEN_HERE
    ```
4.  **Start Ngrok**: Run:
    ```bash
    ngrok http 8000
    ```

## Troubleshooting

-   **ERR_NGROK_121 (Version too old)**:
    Run this command to update:
    ```bash
    ngrok update
    ```
    *(Assuming your Laravel app is running on port 8000)*.

3.  **Copy the URL**: Look for the `Forwarding` line. It will look something like:
    `https://a1b2-c3d4.ngrok-free.app` -> `http://localhost:8000`
    
    Copy that `https://...` URL.

## 2. Configure Xendit Dashboard

1.  Login to your [Xendit Dashboard](https://dashboard.xendit.co/).
2.  Ensure you are in **Test Mode** (Switch at the top left).
3.  Go to **Settings** > **Developers** > **Callbacks** (or Webhooks).
4.  Find the **Invoices** section (or "Invoice Paid").
5.  Paste your Ngrok URL combined with your webhook route:
    
    **Target URL**: `[YOUR_NGROK_URL]/payment/xendit-callback`
    
    *Example*: `https://a1b2-c3d4.ngrok-free.app/payment/xendit-callback`

6.  Click **Save** and click **Test** if available (ensure your local server is running!).

## 3. Test the Flow

1.  Ensure your Laravel server is running (`php artisan serve`).
2.  Ensure Ngrok is running.
3.  Go to your website, checkout, and pay.
4.  When you pay (simulate success in Xendit Test Page), Xendit will send a signal to Ngrok -> Your Local App.
5.  Check your **Order History**, the status should update to **Paid** automatically!
