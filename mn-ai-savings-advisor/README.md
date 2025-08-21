# MN AI Savings Advisor (MVP)

**Mongolian-first** хуримтлалын зөвлөх demo. Node + Express + OpenAI Responses API ашиглаж, deterministic тооцоог AI тайлбартай хослуулсан.

## Шуурхай ажиллуулах

```bash
cp .env.example .env
# .env дотор OPENAI_API_KEY-ээ хий
npm install
npm run dev
# http://localhost:8787
```

## API

`POST /api/advice`

```json
{
  "income_mnt": 3000000,
  "expenses_mnt": 2000000,
  "existing_savings_mnt": 5000000,
  "monthly_contribution_mnt": 400000,
  "annual_return": 0.12,
  "horizon_months": 24,
  "goal_amount_mnt": 20000000,
  "emergency_fund_months": 3,
  "risk_profile": "balanced",
  "age": 30,
  "dependents": 0
}
```

### Хариу
- `calculations`: deterministic тооцоо (сар бүрийн нэмэх дүн, төгсгөлийн төсөөлөл, яаралтай сангийн зорилт, т.д.)
- `ai`: JSON (монголоор зөвлөгөө, action plan, risk note)

## Архитектурын санаа
- **Deterministic тооцоо**: JavaScript-дээ хийж, **найдвартай**.
- **AI тайлбар/амжилт**: OpenAI Responses API + `json_schema` → тогтвортой JSON.
- **Хэл**: 100% Монгол.
- **Edge-н хувилбар**: Cloudflare Workers/Vercel Edge Function руу зөөхөд амар.

## Cloudflare Worker (Optional, нэг файлтай deployment)
`wrangler.toml` болон `worker.js` үүсгээд тохируулна. (Жишээ кодыг асуувал өгье.)

## Хууль ёсны сануулга
Энэхүү demo нь **санхүүгийн албан зөвлөгөө биш**. Эрсдэл, өгөөж нь баталгаагүй. Хэрэглэгч өөрийн нөхцөл байдалд нийцүүлэн шийдвэр гаргана.
