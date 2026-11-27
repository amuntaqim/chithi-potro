# দূরাগত বাতাসের চিঠি

## চালু করার ধাপ
1. এই ফোল্ডারটি GitHub-এ push করুন।
2. Vercel-এ **Add New → Project** থেকে repo import করুন (Framework: Other, কোনো build command লাগবে না)।
3. Vercel প্রজেক্টের **Storage / Marketplace** থেকে **Neon (Postgres)** যোগ করে প্রজেক্টের সাথে connect করুন। এতে `DATABASE_URL` নিজে থেকেই সেট হয়। টেবিল প্রথমবার চালালে নিজেই তৈরি হয়।
4. **Settings → Environment Variables**-এ দিন:
   - `SITE_PASSWORD` = আপনার পাসওয়ার্ড
   - `SESSION_SECRET` = যেকোনো লম্বা এলোমেলো লেখা
5. **Redeploy** করুন।

পাসওয়ার্ড বদলালে সব ডিভাইসের লগইন আপনাআপনি বাতিল হয়ে যাবে।
চিঠি সার্ভারে (Neon Postgres) সেভ হয়; নেট না থাকলে ব্রাউজারে রেখে পরে সিঙ্ক করে।
