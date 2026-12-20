# راه‌اندازی بانک پرامپت
1. همه فایل‌های این پوشه (به‌جز worker/) را در مخزن بریزید؛ Pages را روی main روشن کنید.
2. Cloudflare: Workers & Pages ← Create Worker ← محتوای worker/worker.js را بچسبانید.
3. Storage ← KV ← یک namespace بسازید و با نام KV به Worker وصل کنید.
4. Settings ← Variables: OWNER_ID, REPO, BRANCH, ORIGIN (مقادیر worker/wrangler.toml) و Secrets: EITAA_TOKEN (توکن جدید برنامک) و GITHUB_TOKEN (fine-grained، فقط همین مخزن، Contents: Read and write).
5. در data/settings.json مقدار apiUrl را با آدرس Worker پر کنید (یک‌بار، قبل از انتشار؛ کاربران هرگز آن را نمی‌بینند).
6. برای ابزارهای هوشمند: Secret با نام GATEINO_KEY (کلید gc_ گیتینو) را اضافه کنید. اگر ارسال پیام خطا داد، EITAA_SEND_URL را با آدرس دقیق sendMessage بگذارید.
