import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: "https://api.deepseek.com/v1" });
  try {
    const { agi, filingStatus, state, age, cashDonation, appreciatedStock, stockCostBasis, has403b, hasHSA, goal } = await req.json();
    const agiVal = parseFloat(agi) || 0;
    const ageVal = parseInt(age) || 45;
    const cashDed = parseFloat(cashDonation) || 0;
    const stockValue = parseFloat(appreciatedStock) || 0;
    const basis = parseFloat(stockCostBasis) || 0;
    const stockGain = Math.max(0, stockValue - basis);

    const federalBrackets = filingStatus === "single"
      ? [[0,11600,10],[11600,47150,12],[47150,100525,22],[100525,191950,24],[191950,243725,32],[243725,609350,35],[609350,Infinity,37]]
      : [[0,23200,10],[23200,94300,12],[94300,201050,22],[201050,383900,24],[383900,487450,32],[487450,731200,35],[731200,Infinity,37]];
    const marginalRate = (federalBrackets.find(([lo, hi]) => agiVal > lo && agiVal <= hi) || [0,Infinity,37])[2] as number;

    const standardDed = filingStatus === "single" ? 14600 : 29200;
    const itemized = cashDed + stockGain + (hasHSA ? 4150 : 0) + 500;
    const useItemized = itemized > standardDed;
    const taxSavings = (useItemized ? itemized : standardDed) * marginalRate / 100;
    const stockCGTax = stockGain * 15 / 100;
    const stockTaxAvoided = stockGain * marginalRate / 100;

    const prompt = `You are a senior tax planning strategist specializing in charitable giving optimization for US taxpayers. Analyze this profile and generate a comprehensive tax optimization strategy.

PROFILE:
- AGI: $${agiVal.toLocaleString()}
- Filing Status: ${filingStatus === "single" ? "Single" : "Married Filing Jointly"}
- State: ${state}
- Age: ${ageVal}
- Cash Charitable Donations: $${cashDed.toLocaleString()}
- Appreciated Stock Value: $${stockValue.toLocaleString()} (Cost Basis: $${basis.toLocaleString()})
- Capital Gain if Sold: $${stockGain.toLocaleString()}
- Has 403(b)/401(k): ${has403b}
- Has HSA: ${hasHSA}
- Goal: ${goal}

CALCULATIONS:
- Marginal Federal Tax Rate: ${marginalRate}%
- Standard Deduction: $${standardDed.toLocaleString()}
- Estimated Itemized Deduction: $${itemized.toLocaleString()}
- Best Approach: ${useItemized ? "Itemize" : "Take Standard Deduction"}
- Tax Savings from Deduction: $${taxSavings.toFixed(0)}
- Capital Gains Tax on Stock (if sold): $${stockCGTax.toFixed(0)}
- Capital Gains Tax Avoided (if donated): $${stockTaxAvoided.toFixed(0)}

Provide a comprehensive strategy covering:
1. Recommended Strategy (top 3 ranked by tax savings impact)
2. DAF Strategy — how to structure a Donor-Advised Fund for bunching
3. Appreciated Stock Strategy — exact mechanics of donating stock vs cash
4. QCD Analysis — eligibility and benefit (for age ${ageVal >= 70 ? "YES, eligible" : "not yet eligible (need age 70½)"})
5. Bunching Strategy — how to alternate itemizing and standard deduction years
6. State Tax Consideration (${state}) — note if ${state} allows charitable deduction
7. Total Estimated Tax Savings — specific dollar amount with implementation steps

Use actual numbers, specific dollar amounts, and clear action steps.`;
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 900,
    });
    return NextResponse.json({ strategy: completion.choices[0]?.message?.content || "Strategy unavailable." });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Optimization failed" }, { status: 500 });
  }
}
