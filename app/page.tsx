"use client";
import { useState } from "react";

export default function CharitableTaxPage() {
  const [agi, setAgi] = useState("95000");
  const [filingStatus, setFilingStatus] = useState("single");
  const [state, setState] = useState("CA");
  const [age, setAge] = useState("45");
  const [cashDonation, setCashDonation] = useState("5000");
  const [appreciatedStock, setAppreciatedStock] = useState("0");
  const [stockCostBasis, setStockCostBasis] = useState("0");
  const [has403b, setHas403b] = useState(true);
  const [hasHSA, setHasHSA] = useState(false);
  const [goal, setGoal] = useState("maximize deductions");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const analyze = async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agi, filingStatus, state, age, cashDonation, appreciatedStock, stockCostBasis, has403b, hasHSA, goal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const federalBrackets = filingStatus === "single" ? [
    { max: 11600, rate: 10 }, { max: 47150, rate: 12 }, { max: 100525, rate: 22 },
    { max: 191950, rate: 24 }, { max: 243725, rate: 32 }, { max: 609350, rate: 35 }, { max: Infinity, rate: 37 },
  ] : [
    { max: 23200, rate: 10 }, { max: 94300, rate: 12 }, { max: 201050, rate: 22 },
    { max: 383900, rate: 24 }, { max: 487450, rate: 32 }, { max: 731200, rate: 35 }, { max: Infinity, rate: 37 },
  ];

  const agiVal = parseFloat(agi) || 0;
  const federalTax = federalBrackets.reduce((acc, b, i) => {
    const prev = i === 0 ? 0 : federalBrackets[i - 1].max;
    const taxable = Math.min(Math.max(agiVal - prev, 0), b.max - prev);
    return acc + taxable * (b.rate / 100);
  }, 0);
  const marginalRate = federalBrackets.find(b => agiVal <= b.max)?.rate || 37;

  const standardDed = filingStatus === "single" ? 14600 : 29200;
  const cashDed = parseFloat(cashDonation) || 0;
  const stockGain = Math.max(0, (parseFloat(appreciatedStock) || 0) - (parseFloat(stockCostBasis) || 0));
  const itemized = cashDed + stockGain + (hasHSA ? 4150 : 0) + 500;
  const useItemized = itemized > standardDed;
  const totalDeduction = useItemized ? itemized : standardDed;
  const taxSavings = (totalDeduction * marginalRate / 100);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-400 to-pink-300 bg-clip-text text-transparent mb-2">
            AI Charitable Tax Optimizer
          </h1>
          <p className="text-gray-400">Maximize tax benefits through DAFs, QCDs, appreciated stock & bunching strategies</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-gray-900/60 border border-rose-500/20 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-rose-400">Tax Profile</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Annual Gross Income (AGI)</label>
                <input type="number" value={agi} onChange={e => setAgi(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-rose-500/60" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Filing Status</label>
                <select value={filingStatus} onChange={e => setFilingStatus(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-rose-500/60">
                  <option value="single">Single</option>
                  <option value="married">Married Filing Jointly</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Age</label>
                <input type="number" value={age} onChange={e => setAge(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-rose-500/60" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">State</label>
                <input value={state} onChange={e => setState(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-rose-500/60" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Cash Donation ($)</label>
                <input type="number" value={cashDonation} onChange={e => setCashDonation(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-rose-500/60" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Appreciated Stock Value ($)</label>
                <input type="number" value={appreciatedStock} onChange={e => setAppreciatedStock(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-rose-500/60" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Stock Cost Basis ($)</label>
                <input type="number" value={stockCostBasis} onChange={e => setStockCostBasis(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-rose-500/60" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Financial Goal</label>
                <select value={goal} onChange={e => setGoal(e.target.value)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-rose-500/60">
                  <option value="maximize deductions">Maximize Deductions</option>
                  <option value="minimize taxes">Minimize Taxes</option>
                  <option value="balanced giving">Balanced Giving & Tax Benefit</option>
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-gray-300">
                <input type="checkbox" checked={has403b} onChange={e => setHas403b(e.target.checked)} className="accent-rose-500" /> Has 403(b)/401(k)
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-300">
                <input type="checkbox" checked={hasHSA} onChange={e => setHasHSA(e.target.checked)} className="accent-rose-500" /> Has HSA Eligible Plan
              </label>
            </div>
            <button onClick={analyze} disabled={loading} className="w-full bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 disabled:from-gray-600 disabled:to-gray-600 text-white font-semibold py-3 rounded-xl transition-all mt-2 disabled:cursor-not-allowed">
              {loading ? "Optimizing..." : "🧮 Optimize Tax Strategy"}
            </button>
            {error && <p className="text-red-400 text-sm">{error}</p>}
          </div>

          <div className="bg-gray-900/60 border border-rose-500/20 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-rose-400">Quick Tax Estimate</h2>
            <div className="space-y-3">
              <div className="bg-gray-800/60 rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Federal Income Tax (Estimated)</div>
                <div className="text-xl font-bold text-gray-200">${federalTax.toFixed(0)}</div>
                <div className="text-xs text-gray-500">Marginal Rate: {marginalRate}%</div>
              </div>
              <div className="bg-gray-800/60 rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Standard Deduction</div>
                <div className="text-lg font-bold text-gray-300">${standardDed.toLocaleString()}</div>
              </div>
              <div className="bg-gray-800/60 rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Itemized Deduction (Charity + Other)</div>
                <div className={`text-lg font-bold ${useItemized ? "text-emerald-300" : "text-gray-400"}`}>${itemized.toFixed(0)} {useItemized ? "✓ Better" : "✗ Worse"}</div>
              </div>
              <div className="bg-gray-800/60 rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Estimated Tax Savings from Deduction</div>
                <div className="text-xl font-bold text-emerald-300">${taxSavings.toFixed(0)}</div>
              </div>
              {stockGain > 0 && (
                <div className="bg-emerald-900/30 border border-emerald-500/30 rounded-xl p-3">
                  <div className="text-xs text-emerald-400 mb-1">Stock Donation Bonus</div>
                  <div className="text-sm text-emerald-300">Donating ${stockGain.toFixed(0)} in gains avoids ${(stockGain * marginalRate / 100).toFixed(0)} in capital gains tax</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {result && (
          <div className="bg-gray-900/60 border border-rose-500/20 rounded-2xl p-6 mb-6">
            <h2 className="text-lg font-semibold text-rose-400 mb-4">🤖 AI Tax Optimization Strategy</h2>
            <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{result.strategy}</div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          {[
            { icon: "💰", title: "Donor-Advised Fund (DAF)", desc: "Bunch multiple years of giving into one DAF contribution to exceed the standard deduction in high-yield years." },
            { icon: "🎁", title: "Appreciated Stock", desc: "Donate stocks held >1 year to avoid capital gains AND get a deduction for the full fair market value." },
            { icon: "🏛️", title: "QCD Strategy (70½+)", desc: "Transfer up to $105,000 directly from IRA to charity — counts as RMD but not taxable income." },
            { icon: "📋", title: "Bunching Strategy", desc: "Combine standard deduction years with large charitable years to alternate between itemizing and taking the standard deduction." },
          ].map(t => (
            <div key={t.title} className="bg-gray-900/40 border border-gray-800 rounded-xl p-4">
              <div className="text-2xl mb-2">{t.icon}</div>
              <div className="text-rose-400 font-semibold mb-1">{t.title}</div>
              <p className="text-gray-400 text-xs">{t.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
