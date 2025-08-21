import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import OpenAI from 'openai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// --- Simple finance helpers (deterministic, not AI) ---
function futureValue({ initial=0, monthly=0, annualRate=0.16, months=12 }) {
  const r = annualRate / 12;
  // FV of initial lump sum
  const fvInitial = initial * Math.pow(1 + r, months);
  // FV of monthly contributions (annuity due at end of each month)
  const fvMonthly = monthly * ((Math.pow(1 + r, months) - 1) / r);
  return fvInitial + fvMonthly;
}
function monthlyNeededForGoal({ goalAmount, initial=0, annualRate=0.16, months=12 }) {
  const r = annualRate / 12;
  const fvInitial = initial * Math.pow(1 + r, months);
  const remaining = Math.max(goalAmount - fvInitial, 0);
  if (remaining === 0) return 0;
  return remaining * (r) / (Math.pow(1 + r, months) - 1);
}
function monthsToGoal({ goalAmount, initial=0, monthly=0, annualRate=0.16, maxMonths=600 }) {
  const r = annualRate / 12;
  let balance = initial;
  for (let m = 1; m <= maxMonths; m++) {
    balance = balance * (1 + r) + monthly;
    if (balance >= goalAmount) return m;
  }
  return null;
}

const SAVINGS_SCHEMA = {
  name: "SavingsAdvice",
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      advice_text_mn: { type: "string", description: "Зөвлөгөөг Монгол хэлээр. Найрсаг, товч, тодорхой." },
      reminders: { type: "array", items: { type: "string" }, description: "Хийхүйц богино санамжууд." },
      risk_note: { type: "string", description: "Эрсдэлийн анхааруулга, хууль ёсны тайлбар." },
      action_plan: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            title: { type: "string" },
            steps: { type: "array", items: { type: "string" } }
          },
          required: ["title","steps"]
        }
      },
      tags: { type: "array", items: { type: "string" }, description: "Ключ үгс: ‘яаралтай сан’, ‘зорилго’, ‘сарын төсөв’ гэх мэт." }
    },
    required: ["advice_text_mn","risk_note","action_plan"]
  },
  strict: true
};

app.post('/api/advice', async (req, res) => {
  try {
    const payload = req.body || {};
    // Basic validation & defaults
    const {
      income_mnt = 0,
      expenses_mnt = 0,
      existing_savings_mnt = 0,
      monthly_contribution_mnt = 0,
      annual_return = 0.12, // 12% default
      horizon_months = 12,
      goal_amount_mnt = null, // optional
      emergency_fund_months = 3,
      risk_profile = "balanced", // conservative | balanced | growth
      age = 30,
      dependents = 0
    } = payload;

    // Compute deterministic plan
    const net_capacity = Math.max(income_mnt - expenses_mnt, 0);
    const safe_monthly = Math.min(monthly_contribution_mnt || Math.floor(net_capacity * 0.3), net_capacity);

    const fv = futureValue({
      initial: existing_savings_mnt,
      monthly: safe_monthly,
      annualRate: annual_return,
      months: horizon_months
    });

    const emergency_target = expenses_mnt * emergency_fund_months;
    const emergency_gap = Math.max(emergency_target - existing_savings_mnt, 0);

    let monthly_for_goal = null;
    let months_to_goal = null;
    if (goal_amount_mnt && goal_amount_mnt > 0) {
      monthly_for_goal = Math.ceil(
        monthlyNeededForGoal({
          goalAmount: goal_amount_mnt,
          initial: existing_savings_mnt,
          annualRate: annual_return,
          months: horizon_months
        })
      );
      months_to_goal = monthsToGoal({
        goalAmount: goal_amount_mnt,
        initial: existing_savings_mnt,
        monthly: safe_monthly,
        annualRate: annual_return,
        maxMonths: 1200
      });
    }

    const calc = {
      net_capacity,
      suggested_monthly_contribution_mnt: safe_monthly,
      projected_balance_end_mnt: Math.round(fv),
      emergency_target_mnt: Math.round(emergency_target),
      emergency_gap_mnt: Math.round(emergency_gap),
      monthly_for_goal_mnt: monthly_for_goal,
      months_to_goal_if_using_suggested: months_to_goal,
      inputs: {
        income_mnt, expenses_mnt, existing_savings_mnt, annual_return, horizon_months, goal_amount_mnt,
        emergency_fund_months, risk_profile, age, dependents
      }
    };

    // System prompt in Mongolian
    const systemPrompt = `
Та Монгол хэл дээр зөвлөдөг, санхүүгийн сахилга, хуримтлалын сэдлийг нэмэгдүүлэхэд чиглэсэн санхүүгийн зөвлөх.
- Хэрэглэгчийн өгөгдлийг тайлбарлахдаа тоонуудыг MNT тэмдэгтэйгээр, таслалтай форматла.
- Эрсдэлийн тайлбар, сануулгыг заавал оруул.
- Хэлбэр: найрсаг, товч, хэрэгжүүлэхүйц. 
- Мөнгө хэт амлахгүй, бодит зөвлөмж өг.
`;

    // User prompt with deterministic calculations injected
    const userPrompt = {
      role: "user",
      content: [
        { type: "text", text: "Доорх өгөгдөл дээр үндэслэж зөвлөгөө гарга. Тоонуудыг ашиглан богино, хэрэгжүүлэх төлөвлөгөө бэлд." },
        { type: "input_text", text: JSON.stringify(calc, null, 2) }
      ]
    };

    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: [
        { role: "system", content: systemPrompt },
        userPrompt
      ],
      response_format: { type: "json_schema", json_schema: SAVINGS_SCHEMA }
    });

    // Extract JSON text safely
    const getOutputText = (resp) => {
      try {
        if (resp.output_text) return resp.output_text;
        if (resp.output && resp.output.length) {
          const first = resp.output[0];
          if (first && first.content && first.content.length && first.content[0].type === 'output_text') {
            return first.content[0].text;
          }
          // Sometimes the SDK nests differently; fall back:
          const anyText = JSON.stringify(resp.output);
          return anyText;
        }
        if (resp?.choices?.[0]?.message?.content) return resp.choices[0].message.content;
      } catch (e) {}
      return null;
    };

    const text = getOutputText(response) || "{}";
    let ai;
    try {
      ai = JSON.parse(text);
    } catch (e) {
      ai = { advice_text_mn: text, risk_note: "JSON parse алдаа. Текст зөвлөгөөг ашиглана уу.", action_plan: [] };
    }

    res.json({ ok: true, calculations: calc, ai });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err?.message || "Server error" });
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const port = process.env.PORT || 8787;
app.listen(port, () => {
  console.log(`MN AI Savings Advisor running on http://localhost:${port}`);
});
