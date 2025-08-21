import React, { useMemo, useState } from "react";
import { PiggyBank, Shield, Sparkles, ArrowRight, CheckCircle2, Lock, Smartphone, Rocket, Leaf, ChevronRight, LineChart as LineChartIcon } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

// -------------------------------------------------------------
// Nova Life — Lightweight landing page + simple savings wizard
// Language: Mongolian  |  Brand: distinct from Mandal Health
// Palette hint: light, calm greens + soft blues (tailwind classes)
// -------------------------------------------------------------

// Small helpers
const fmtMNT = (n) => {
  try {
    return n.toLocaleString("mn-MN");
  } catch {
    return new Intl.NumberFormat("mn-MN").format(n);
  }
};

const SectionTitle = ({ kicker, title, subtitle }) => (
  <div className="max-w-3xl mx-auto text-center mb-10">
    {kicker && (
      <div className="inline-block rounded-full px-3 py-1 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-3">
        {kicker}
      </div>
    )}
    <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
      {title}
    </h2>
    {subtitle && (
      <p className="mt-3 text-slate-600 text-lg leading-relaxed">{subtitle}</p>
    )}
  </div>
);

// Projection calculation (monthly compounding)
function buildProjection({ monthly, years, annualRate }) {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualRate / 12; // monthly rate (e.g., 0.12/12)

  let balance = 0;
  const points = [];
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + r) + monthly;
    if (m % 12 === 0 || m === months) {
      points.push({
        name: `${Math.ceil(m / 12)} жил`,
        value: Math.round(balance),
      });
    }
  }
  return { points, total: Math.round(balance) };
}

const GOALS = [
  { key: "emergency", label: "Яаралтай сан", icon: Shield },
  { key: "home", label: "Байрны урьдчилгаа", icon: HomeIcon },
  { key: "travel", label: "Гэр бүлийн аялал", icon: Rocket },
  { key: "retirement", label: "Тэтгэврийн хуримтлал", icon: Leaf },
  { key: "education", label: "Хүүхдийн боловсрол", icon: PiggyBank },
];

function HomeIcon(props){
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} {...props}>
      <path fill="currentColor" d="M12 3l9 7h-2v11h-6v-6H11v6H5V10H3l9-7z"/>
    </svg>
  )
}

const RISK = [
  { key: "conservative", label: "Бага эрсдэл", rate: 0.08, desc: "Тогтвортой, урт хугацааны хандлага" },
  { key: "balanced", label: "Тэнцвэртэй", rate: 0.12, desc: "Өсөлт ба тогтвортой байдлыг хослуулна" },
  { key: "growth", label: "Өсөлт", rate: 0.16, desc: "Илүү өндөр өгөөжийг зорих" },
];

function SavingsWizard(){
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState(GOALS[0].key);
  const [monthly, setMonthly] = useState(300000); // ₮300k
  const [years, setYears] = useState(3);
  const [risk, setRisk] = useState(RISK[1].key); // balanced default

  const rate = useMemo(() => RISK.find(r => r.key === risk)?.rate ?? 0.12, [risk]);
  const { points, total } = useMemo(() => buildProjection({ monthly, years, annualRate: rate }), [monthly, years, rate]);

  const GoalIcon = GOALS.find(g => g.key === goal)?.icon ?? PiggyBank;

  return (
    <div className="w-full bg-white/70 backdrop-blur border border-slate-200 rounded-2xl p-6 md:p-8 shadow-sm">
      <div className="flex items-center gap-2 text-slate-500 text-sm mb-6">
        <LineChartIcon className="w-4 h-4"/>
        <span>Төлөвлөгөө үүсгэх — {step}/5</span>
      </div>

      {step === 1 && (
        <div>
          <h3 className="text-xl font-semibold mb-2">Зорилгоо сонгох</h3>
          <p className="text-slate-600 mb-4">Таны хуримтлал юунд зориулагдах вэ?</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {GOALS.map((g) => (
              <button
                key={g.key}
                onClick={() => setGoal(g.key)}
                className={`group flex flex-col items-center gap-2 rounded-xl border p-4 transition ${goal===g.key?"border-emerald-500 bg-emerald-50":"border-slate-200 hover:border-slate-300"}`}
              >
                <g.icon className={`w-5 h-5 ${goal===g.key?"text-emerald-600":"text-slate-500"}`}/>
                <span className="text-sm font-medium text-slate-800">{g.label}</span>
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-between">
            <div/>
            <button onClick={() => setStep(2)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition">
              Үргэлжлүүлэх <ArrowRight className="w-4 h-4"/>
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h3 className="text-xl font-semibold mb-2">Сар бүрийн дүн</h3>
          <p className="text-slate-600 mb-4">Сар бүр автоматаар хуримтлуулах дүнгээ сонгоно уу.</p>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm text-slate-600">Сар бүрийн дүн (₮50,000 – ₮5,000,000)</label>
              <input type="range" min={50000} max={5000000} step={50000}
                     value={monthly}
                     onChange={(e)=>setMonthly(parseInt(e.target.value))}
                     className="w-full accent-emerald-600 mt-2"/>
              <div className="mt-2 text-slate-800 text-lg font-semibold">₮{fmtMNT(monthly)}</div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 bg-white">
              <div className="text-sm text-slate-500">Товч зөвлөмж</div>
              <ul className="mt-2 space-y-2 text-sm text-slate-700 list-disc pl-5">
                <li>Орлогын 10–20%-ийг хуримтлалд шилжүүлэх нь түгээмэл зөвлөмж.</li>
                <li>Хүсвэл та хэзээд дүнгээ нэмэх/багасгаж болно.</li>
              </ul>
            </div>
          </div>
          <div className="mt-6 flex justify-between">
            <button onClick={() => setStep(1)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50">Буцах</button>
            <button onClick={() => setStep(3)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition">Үргэлжлүүлэх <ArrowRight className="w-4 h-4"/></button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h3 className="text-xl font-semibold mb-2">Хугацаа</h3>
          <p className="text-slate-600 mb-4">Та хэдэн жилийн хугацаанд хуримтлуулах вэ?</p>
          <label className="text-sm text-slate-600">Хугацаа (1–10 жил)</label>
          <input type="range" min={1} max={10} step={1} value={years} onChange={(e)=>setYears(parseInt(e.target.value))} className="w-full accent-emerald-600 mt-2"/>
          <div className="mt-2 text-slate-800 text-lg font-semibold">{years} жил</div>
          <div className="mt-6 flex justify-between">
            <button onClick={() => setStep(2)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50">Буцах</button>
            <button onClick={() => setStep(4)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition">Үргэлжлүүлэх <ArrowRight className="w-4 h-4"/></button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <h3 className="text-xl font-semibold mb-2">Эрсдэлийн түвшин</h3>
          <p className="text-slate-600 mb-4">Танд тохирох өгөөж/эрсдэлийн түвшнээ сонгоно уу.</p>
          <div className="grid md:grid-cols-3 gap-3">
            {RISK.map((r) => (
              <button key={r.key} onClick={()=>setRisk(r.key)} className={`text-left rounded-xl border p-4 transition ${risk===r.key?"border-emerald-500 bg-emerald-50":"border-slate-200 hover:border-slate-300"}`}>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 ${risk===r.key?"text-emerald-600":"text-slate-300"}`}/>
                  <div className="font-medium text-slate-900">{r.label}</div>
                </div>
                <div className="text-sm text-slate-600 mt-1">{r.desc}</div>
                <div className="mt-2 text-sm font-semibold text-emerald-700">Жилд жишиг өгөөж: {(r.rate*100).toFixed(0)}%</div>
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-between">
            <button onClick={() => setStep(3)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50">Буцах</button>
            <button onClick={() => setStep(5)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition">Дүгнэлт харах <ArrowRight className="w-4 h-4"/></button>
          </div>
        </div>
      )}

      {step === 5 && (
        <div>
          <h3 className="text-xl font-semibold mb-2">Төлөвлөгөөний дүгнэлт</h3>
          <p className="text-slate-600 mb-4">Доорх нь танд зориулсан урьдчилсан тооцоолол юм.</p>
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 p-4 bg-white">
              <div className="flex items-center gap-2 text-slate-700 mb-2">
                <GoalIcon className="w-4 h-4 text-emerald-600"/>
                <span className="font-medium">Зорилго: {GOALS.find(g=>g.key===goal)?.label}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">Сар бүр</div>
                  <div className="text-slate-900 font-semibold">₮{fmtMNT(monthly)}</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">Хугацаа</div>
                  <div className="text-slate-900 font-semibold">{years} жил</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">Жил бүрийн жишиг өгөөж</div>
                  <div className="text-slate-900 font-semibold">{(rate*100).toFixed(0)}%</div>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-slate-500">Таамаг дүн</div>
                  <div className="text-slate-900 font-semibold">₮{fmtMNT(total)}</div>
                </div>
              </div>
              <div className="mt-4 text-xs text-slate-500">
                * Тооцоо нь жишээ бөгөөд ирээдүйн өгөөжийг батлахгүй. Таны бодит үр дүн бүтээгдэхүүн, шимтгэл, татвар, зах зээлийн нөхцөлөөс хамаарна.
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 bg-white">
              <div className="flex items-center gap-2 mb-2 text-slate-700"><LineChartIcon className="w-4 h-4 text-emerald-600"/>Өсөлтийн график</div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={points} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(v)=>`₮${fmtMNT(v)}`} width={80} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(v)=>`₮${fmtMNT(v)}`} />
                    <Line type="monotone" dataKey="value" strokeWidth={3} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition">Төлөвлөгөөг эхлүүлэх <ArrowRight className="w-4 h-4"/></button>
            <button onClick={()=>setStep(1)} className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50">Дахин тооцоолох</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function NovaLifeLanding(){
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-sky-50">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500"/>
            <div className="text-lg font-bold tracking-tight">Nova Life</div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-700">
            <a href="#how" className="hover:text-slate-900">Хэрхэн ажилладаг</a>
            <a href="#features" className="hover:text-slate-900">Онцлог</a>
            <a href="#fees" className="hover:text-slate-900">Шимтгэл</a>
            <a href="#safety" className="hover:text-slate-900">Аюулгүй байдал</a>
            <a href="#faq" className="hover:text-slate-900">Түгээмэл асуулт</a>
          </nav>
          <div className="flex items-center gap-2">
            <button className="hidden md:inline-flex px-3 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50">Нэвтрэх</button>
            <a href="#wizard" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition">
              Эхлэх <ArrowRight className="w-4 h-4"/>
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5"/> Хуримтлал — энгийн болгоё
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Зорилгодоо <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-sky-600">амархан</span> хүрэх хуримтлал.
              </h1>
              <p className="mt-4 text-lg text-slate-700">
                Nova Life нь хэт төвөггүй, ойлгомжтой алхмуудаар таны хуримтлалыг эхлүүлэхэд тусална. 
                Банк биш. Mandal Health биш. Бие даасан, ухаалаг санхүүгийн түнш.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#wizard" className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-sm">
                  Төлөвлөгөө үүсгэх <ArrowRight className="w-4 h-4"/>
                </a>
                <a href="#how" className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-slate-300 text-slate-800 hover:bg-white">
                  Хэрхэн ажилладаг
                </a>
              </div>
              <div className="mt-6 flex items-center gap-3 text-sm text-slate-600">
                <CheckCircle2 className="w-4 h-4 text-emerald-600"/> 1 минут хүрэхгүй хугацаанд эхлүүлнэ
                <CheckCircle2 className="w-4 h-4 text-emerald-600"/> Шилэн шимтгэл
                <CheckCircle2 className="w-4 h-4 text-emerald-600"/> Уян хатан татан авалт
              </div>
            </div>
            <div className="relative">
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-emerald-200/50 rounded-full blur-3xl"/>
              <div className="absolute -bottom-12 -left-6 w-72 h-72 bg-sky-200/60 rounded-full blur-3xl"/>
              <div id="wizard" className="relative">
                <SavingsWizard/>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <SectionTitle
            kicker="Онцлог"
            title="Хурдан, хялбар, ойлгомжтой"
            subtitle="Nova Life нь өдөр тутмын амьдралд тохирсон, төвөггүй хуримтлалын туршлагыг санал болгодог."
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 p-5 bg-white">
              <div className="flex items-center gap-2 text-emerald-700"><Sparkles className="w-4 h-4"/> 1 минутад эхлүүлнэ</div>
              <p className="mt-2 text-slate-600 text-sm">3–5 товшилтоор төлөвлөгөөгөө бэлэн болгоорой.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5 bg-white">
              <div className="flex items-center gap-2 text-emerald-700"><PiggyBank className="w-4 h-4"/> Зорилгод нийцүүлнэ</div>
              <p className="mt-2 text-slate-600 text-sm">Байр, аялал, боловсрол, яаралтай сан — бүгдэд тохируулна.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5 bg-white">
              <div className="flex items-center gap-2 text-emerald-700"><Shield className="w-4 h-4"/> Аюулгүй хадгалалт</div>
              <p className="mt-2 text-slate-600 text-sm">Олон түвшний хамгаалалт ба түншийн дэд бүтэц.</p>
            </div>
            <div className="rounded-2xl border border-slate-200 p-5 bg-white">
              <div className="flex items-center gap-2 text-emerald-700"><Smartphone className="w-4 h-4"/> Гар утаснаас удирдана</div>
              <p className="mt-2 text-slate-600 text-sm">Авто шилжүүлэг, ухаалаг сануулга, уян татан авалт.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-16 md:py-20 border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <SectionTitle
            kicker="Алхмууд"
            title="Хэрхэн ажилладаг вэ?"
            subtitle="Зөвхөн гурван хялбар алхам. Үлдсэнийг бид автоматжуулна."
          />
          <div className="grid md:grid-cols-3 gap-6">
            {[{
              title: "Зорилгоо сонгоно",
              desc: "Бид танд тохирсон төлөвлөгөө санал болгоно.",
            },{
              title: "Сар бүрийн дүнгээ тогтооно",
              desc: "Өдөр тутмын төсөвт тань тааруулан уян хатан." ,
            },{
              title: "Картаа холбож эхлүүлнэ",
              desc: "Автомат хуримтлал — санаа зовнил багатай.",
            }].map((s, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 p-6 bg-gradient-to-b from-white to-emerald-50/40">
                <div className="flex items-center gap-2 text-sm text-emerald-700"><span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 font-semibold">{i+1}</span> Алхам {i+1}</div>
                <div className="mt-3 text-lg font-semibold text-slate-900">{s.title}</div>
                <p className="text-slate-600 mt-1">{s.desc}</p>
                <ChevronRight className="w-5 h-5 text-emerald-500 mt-3"/>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fees */}
      <section id="fees" className="py-16 md:py-20">
        <div className="max-w-6xl mx-auto px-4">
          <SectionTitle
            kicker="Шимтгэлийн жишиг"
            title="Шилэн, ойлгомжтой үнэ"
            subtitle="Доорх нь туршилтын хуудсан дээрх жишээ мэдээлэл юм. Бодит бүтээгдэхүүнээс хамаарч өөрчлөгдөнө."
          />
          <div className="grid md:grid-cols-3 gap-4">
            {[{
              h:"Данс нээх / хаах",
              p:"0₮",
              d:"Нуух шимтгэлгүй, шууд эхлүүлнэ",
            },{
              h:"Сар бүрийн үйлчилгээ",
              p:"0₮",
              d:"Цэвэр шимтгэлгүй хэрэглээ",
            },{
              h:"Удирдлагын шимтгэл",
              p:"жилд жишээ нь 0.9%",
              d:"Бүтээгдэхүүнээс хамаарч ялгаатай",
            }].map((f, i)=> (
              <div key={i} className="rounded-2xl border border-slate-200 p-6 bg-white">
                <div className="text-sm text-slate-500">{f.h}</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{f.p}</div>
                <div className="text-slate-600 mt-1 text-sm">{f.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety */}
      <section id="safety" className="py-16 md:py-20 border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <SectionTitle
            kicker="Аюулгүй байдал"
            title="Таны мөнгө — нэн тэргүүнд"
            subtitle="Nova Life нь бие даасан брэнд бөгөөд Mandal Health болон бусад брэндүүдтэй холилдохгүй. Аюулгүй байдал, өгөгдлийн хамгаалалтыг бид тэргүүн зорилт болгодог."
          />
          <div className="grid md:grid-cols-3 gap-4">
            {[{
              icon: <Lock className="w-4 h-4"/>,
              h: "Олон түвшний хамгаалалт",
              d: "Нууцлал, 2FA, сэжигтэй үйлдлийн хяналт",
            },{
              icon: <Shield className="w-4 h-4"/>,
              h: "Түншийн дэд бүтэц",
              d: "Дотоод/гадаад санхүүгийн түншүүдтэй хамтран хэрэгжинэ",
            },{
              icon: <CheckCircle2 className="w-4 h-4"/>,
              h: "Шилэн ил тод байдал",
              d: "Төлбөр, эрсдэл, нөхцөлөө ойлгомжтой тайлбарлана",
            }].map((s, i)=> (
              <div key={i} className="rounded-2xl border border-slate-200 p-6 bg-gradient-to-b from-white to-sky-50/50">
                <div className="flex items-center gap-2 text-emerald-700">{s.icon} {s.h}</div>
                <div className="text-slate-600 mt-1 text-sm">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4">
          <SectionTitle kicker="FAQ" title="Түгээмэл асуултууд" subtitle="Товч, ойлгомжтой хариултууд."/>
          <div className="space-y-4">
            {[{
              q:"Хэрхэн эхлүүлэх вэ?",
              a:"Дээрх \"Төлөвлөгөө үүсгэх\" товчийг дарж 3 алхмаар тохируулна.",
            },{
              q:"Өгөөж баталгаатай юу?",
              a:"Үгүй. Дээрх хувь нь зөвхөн жишээ бөгөөд бодит өгөөж зах зээлийн нөхцөл, бүтээгдэхүүний бүтэц, шимтгэл, татвар зэрэг олон зүйлээс хамаарна.",
            },{
              q:"Мөнгө татах боломжтой юу?",
              a:"Таны сонгосон бүтээгдэхүүнээс хамаарч уян хатан байж болно. Нөхцөлийг заавал уншина уу.",
            },{
              q:"Nova Life нь Mandal Health-тэй холбоотой юу?",
              a:"Үгүй. Nova Life нь бие даасан, өөр экосистем.",
            }].map((f, i)=> (
              <div key={i} className="rounded-2xl border border-slate-200 p-5 bg-white">
                <div className="font-medium text-slate-900">{f.q}</div>
                <div className="text-slate-600 mt-1 text-sm leading-relaxed">{f.a}</div>
              </div>
            ))}
          </div>
          <div className="text-center mt-8">
            <a href="#wizard" className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition">
              Төлөвлөгөөг одоо эхлүүлэх <ArrowRight className="w-4 h-4"/>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/80">
        <div className="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-6 items-center">
          <div>
            <div className="text-lg font-bold">Nova Life</div>
            <div className="text-slate-600 text-sm">Амьдралын төлөө</div>
            <div className="text-slate-500 text-xs mt-2">© 2025 Nova Life LLC. Бүх эрх хуулиар хамгаалагдсан. Энэхүү хуудас нь бүтээгдэхүүний туршилтын загвар бөгөөд хууль зүйн зөвлөгөө биш.</div>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-slate-700 md:justify-end">
            <a href="#" className="hover:text-slate-900">Нууцлал</a>
            <a href="#" className="hover:text-slate-900">Нөхцөл</a>
            <a href="#" className="hover:text-slate-900">Тусламж</a>
          </div>
        </div>
      </footer>
    </div>
  );
}