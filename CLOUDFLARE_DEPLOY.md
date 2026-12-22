# Dream Shop — Cloudflare হোস্টিং গাইড

আপনার **Dream Shop** ওয়েবসাইটটি এখন Cloudflare-এ হোস্ট করার জন্য পুরোপুরি প্রস্তুত।
কোনো API key বা ডেটাবেস লাগবে না—এটি সরাসরি স্ট্যাটিক ওয়েবসাইট হিসেবে চলবে।

## ফাইলগুলো যা যোগ করা হয়েছে
- `public/_headers` — সিকিউরিটি ও ফাস্ট ক্যাশিং হেডার।
- `wrangler.jsonc` — Cloudflare Workers Static Assets কনফিগারেশন (`"name": "dreme"` এবং `"not_found_handling": "single-page-application"` যা `_redirects` ছাড়াই সব SPA রাউট সাপোর্ট করে)।

## পদ্ধতি ১: Cloudflare Pages (GitHub দিয়ে — সবচেয়ে সহজ)
1. এই প্রোজেক্টটি আপনার GitHub অ্যাকাউন্টে push করুন।
2. [Cloudflare Dashboard](https://dash.cloudflare.com/) এ যান → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. আপনার GitHub repository সিলেক্ট করুন।
4. Build Settings দিন:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node version** (প্রয়োজনে Environment Variable): `NODE_VERSION` = `20`
5. **Save and Deploy** ক্লিক করুন। কয়েক সেকেন্ডের মধ্যেই আপনার সাইট `*.pages.dev` লিংকে লাইভ হয়ে যাবে।

## পদ্ধতি ২: Cloudflare Pages (সরাসরি `dist` আপলোড)
1. নিজের কম্পিউটারে প্রোজেক্ট ফোল্ডারে চালান:
   ```bash
   npm install
   npm run build
   ```
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
3. প্রোজেক্টের ভেতরের `dist` ফোল্ডারটি আপলোড করে **Deploy site** চাপুন।

## পদ্ধতি ৩: Wrangler CLI দিয়ে (Workers Static Assets)
```bash
npm run build
npx wrangler deploy
```

## কাস্টম ডোমেইন যোগ করা
Cloudflare Dashboard → আপনার প্রোজেক্ট → **Custom domains** → **Set up a custom domain** থেকে আপনার নিজের ডোমেইন যুক্ত করতে পারবেন (Free SSL অটোমেটিক চালু হয়ে যাবে)।

## গুরুত্বপূর্ণ নোট
- WhatsApp অর্ডার নম্বর `+91 9325451295` (`src/data/catalog.ts`) ইতিমধ্যেই সেট করা আছে।
- Admin Panel-এর পরিবর্তনগুলো ব্রাউজারের `localStorage`-এ সেভ হয়। সব ভিজিটরের জন্য স্থায়ীভাবে কোনো নতুন প্রোডাক্ট বা ছবি সেট করতে চাইলে `public/images/` ফোল্ডারে ছবি রেখে `src/data/catalog.ts` আপডেট করে পুনরায় deploy করুন।
