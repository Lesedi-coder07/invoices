# Invoice automation

For local development, copy `.env.example` to `.env.local` and fill in your billing defaults and API keys. Use quoted multiline values for the billing addresses and payment notes. Keep `.env.local` out of Git.

Before deploying to Vercel, add the variables from `.env.example` to the project's Production environment. Enter billing addresses and notes with their line breaks. `BILLING_CC`, `BILLING_LOGO`, and `BILLING_ITEM_DESCRIPTION` are optional.

Generate a random `CRON_SECRET` with `openssl rand -hex 32`. Vercel sends it automatically when it runs the scheduled job. Manual GET and POST requests to `/api/bill` must send it as `Authorization: Bearer <CRON_SECRET>`. [Vercel cron authentication](https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs#securing-cron-jobs)
