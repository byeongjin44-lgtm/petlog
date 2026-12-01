# petLog

## 배포 (Vercel)

- 운영 주소: https://petlog-hnxf.vercel.app/ (`main` 브랜치가 자동 반영됨)
- 다른 브랜치에 push 하면 Vercel이 미리보기 주소를 자동으로 만든다.
- Vercel 환경변수 (Production · Preview 모두): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
  - 값은 로컬 `.env.local`과 같다. secret / service_role 키는 넣지 않는다.
- Supabase → Authentication → URL Configuration
  - Site URL: 운영 주소
  - Redirect URLs: `https://petlog-hnxf.vercel.app/**`, 미리보기용 `https://petlog-hnxf-*.vercel.app/**`, 로컬용 `http://localhost:3000/**`

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
