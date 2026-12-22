# Deploying Sky Gadgets Hub on Hostinger (PHP 8.x)

Your ready-to-upload production package is **`skygadgets-hostinger.zip`**.

## 1. Upload & Go Live on Hostinger (3 Minutes)
1. Log into **Hostinger hPanel** → open **Websites** → click **Manage** on your domain → open **File Manager**.
2. Open the **`public_html`** folder (delete the default `default.php` placeholder if present).
3. Click **Upload** → select **`skygadgets-hostinger.zip`** → right-click the uploaded zip → click **Extract** into **`public_html`** (make sure `index.php`, `index.html`, `.htaccess`, `api/`, `assets/`, `data/`, and `storage/` sit directly inside `public_html/`).
4. Ensure PHP version under **Advanced → PHP Configuration** is **PHP 8.1 or higher** (default on Hostinger).
5. Visit your domain! The frontend automatically detects `/api/health.php` and activates the live PHP backend for:
   - Orders & WhatsApp Order Tracking Tokens (`/api/orders.php` & `/api/track.php`)
   - Customer Accounts, Login, Password Reset (`/api/auth.php`)
   - Customer Reviews on About & Product pages (`/api/reviews.php`)
   - Newsletter Subscriptions (`/api/newsletter.php`)
   - Contact Form Email Delivery to `Skygadgetshub@gmail.com` (`/api/contact.php`)

## 2. Optional: Activate Official 1-Tap Google & Facebook OAuth Account Chooser
Because Google and Meta require the website owner's own registered credentials bound to your live domain:
1. **Google Sign-In:** Go to https://console.cloud.google.com/apis/credentials → create an **OAuth 2.0 Web Client ID** → add your live domain (e.g. `https://yourdomain.com` and `https://amadipromise16.github.io`) under **Authorized JavaScript origins** → paste the Client ID into `GOOGLE_CLIENT_ID` in `assets/js/oauth-config.js`.
2. **Facebook Sign-In:** Go to https://developers.facebook.com/apps → create an App with **Facebook Login** → add your domain under **App Domains** → paste the App ID into `FACEBOOK_APP_ID` in `assets/js/oauth-config.js`.

Once pasted, tapping **Google** or **Facebook** inside the Sign In modal automatically opens the official Google/Facebook account picker popup with zero additional code changes.
