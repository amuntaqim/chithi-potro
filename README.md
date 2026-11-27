# দূরাগত বাতাসের চিঠি

## চালু করার ধাপ
1. এই ফোল্ডারটি GitHub-এ push করুন।
2. Vercel-এ **Add New → Project** থেকে repo import করুন (Framework: Other, কোনো build command লাগবে না)।
3. Vercel প্রজেক্টের **Storage / Marketplace** থেকে **Upstash Redis** (ফ্রি) যোগ করে প্রজেক্টের সাথে connect করুন। এতে `KV_REST_API_URL` ও `KV_REST_API_TOKEN` নিজে থেকেই সেট হয়।
4. **Settings → Environment Variables**-এ দিন:
   - `SITE_PASSWORD` = আপনার পাসওয়ার্ড
   - `SESSION_SECRET` = যেকোনো লম্বা এলোমেলো লেখা
5. **Redeploy** করুন।

পাসওয়ার্ড বদলালে সব ডিভাইসের লগইন আপনাআপনি বাতিল হয়ে যাবে।
চিঠি সার্ভারে (Redis) সেভ হয়; নেট না থাকলে ব্রাউজারে রেখে পরে সিঙ্ক করে।
