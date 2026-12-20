# راه‌اندازی بانک پرامپت
1. همه فایل‌های این پوشه (به‌جز worker/) را در مخزن بریزید؛ Pages را روی main روشن کنید.
2. Cloudflare: Workers & Pages ← Create Worker ← محتوای worker/worker.js را بچسبانید.
3. Storage ← KV ← یک namespace بسازید و با نام KV به Worker وصل کنید.
4. Settings ← Variables: OWNER_ID, REPO, BRANCH, ORIGIN (مقادیر worker/wrangler.toml) و Secrets: EITAA_TOKEN (توکن جدید برنامک) و GITHUB_TOKEN (fine-grained، فقط همین مخزن، Contents: Read and write).
5. در data/settings.json مقدار apiUrl را با آدرس Worker پر کنید (یک‌بار، قبل از انتشار؛ کاربران هرگز آن را نمی‌بینند).
6. Secret با نام GAPGPT_KEY (کلید گپ‌جی‌پی‌تی) را بگذارید. اختیاری: GAPGPT_MODEL و FREE_CREDITS (پیش‌فرض 5).
