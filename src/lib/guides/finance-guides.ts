import { DEFAULT_TAX_YEAR, getTaxYearConfig } from "@/lib/calculators/pk-tax";
import type { GuideDefinition } from "./types";

const ACTIVE_TAX = getTaxYearConfig(DEFAULT_TAX_YEAR);
const ACTIVE_YEAR_KEYWORDS = ACTIVE_TAX.key.replace("-", " 20");

export const FINANCE_GUIDES: readonly GuideDefinition[] = [
  {
    slug: "pakistan-fbr-salary-tax-slabs-fy-2025-26-explained",
    metaTitle: `Pakistan FBR Salary Tax Slabs ${ACTIVE_TAX.fiscalYear}`,
    headline: `Pakistan FBR Salary Tax Slabs (${ACTIVE_TAX.fiscalYear}) Explained With Examples`,
    description:
      "Understand monthly and annual FBR salaried income tax slabs, taxable threshold (PKR 600,000), surcharge rules, and take-home salary math.",
    category: "finance",
    categoryLabel: "Pakistan Finance",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-19",
    primaryToolId: "tax-calculator",
    relatedToolIds: ["finance-calculators", "property-vehicle-tax"],
    relatedGuideSlugs: [
      "pseb-freelancer-export-tax-025-vs-1-percent",
      "zakat-nisab-calculation-gold-silver-investments-pakistan",
      "pakistan-electricity-bill-protected-vs-unprotected-slabs",
    ],
    keywords: [
      `fbr salary tax slabs ${ACTIVE_YEAR_KEYWORDS}`,
      "pakistan income tax calculator",
      "monthly salary tax deduction pakistan",
      "600000 tax exemption pakistan",
      "salaried tax breakdown",
    ],
    quickTakeaways: [
      "Annual taxable salary up to PKR 600,000 (PKR 50,000/month) carries 0% income tax.",
      "Marginal slab rates only tax the amount above each threshold—entering a higher slab never reduces your total take-home pay.",
      `The salaried surcharge above PKR 10 million was abolished for ${ACTIVE_TAX.fiscalYear} under Finance Act 2026 (9% remains selectable for FY 2025–26).`,
      "Always verify exact payroll exemptions (medical allowance, EOBI, provident fund) and current Finance Act notifications with FBR IRIS.",
    ],
    intro: [
      "Every July after the Federal Budget, salaried professionals across Pakistan ask the same question when payroll arrives: how much tax will be deducted from my monthly salary? Confusion around progressive tax slabs is widespread—many employees still worry that a small raise pushing them into the next bracket will tax their entire salary at the higher percentage.",
      "In reality, FBR salaried income tax uses progressive marginal slabs: you pay 0% on the first PKR 600,000, a lower rate on the middle slice, and the higher marginal percentage only on rupees earned above the slab floor. Knowing how monthly payroll converts your gross salary into annual taxable income helps you plan budgets, verify payslips, and avoid surprises at return-filing time.",
    ],
    sections: [
      {
        id: "how-progressive-slabs-work",
        heading: "How Progressive Salaried Tax Slabs Work (No Pay Cut Trap)",
        paragraphs: [
          "To estimate payroll tax, start by multiplying your monthly taxable salary by 12 to find annual taxable income. Because tax is defined annually in the Income Tax Ordinance, employers deduct one-twelfth of your estimated annual tax each month.",
          `Under Docly's ${ACTIVE_TAX.fiscalYear} reference slab table, annual income up to PKR 600,000 pays zero tax. Income between PKR 600,001 and PKR 1,200,000 pays 1% solely on the amount exceeding PKR 600,000. Higher brackets combine a fixed base tax (the sum of prior completed slabs) plus a marginal percentage on the excess above that bracket's floor.`,
        ],
        bullets: [
          "PKR 50,000/month (PKR 600,000/year): PKR 0 annual tax (0% effective rate).",
          "PKR 100,000/month (PKR 1,200,000/year): 1% on excess over 600k = PKR 6,000/year (PKR 500/month).",
          "PKR 200,000/month (PKR 2,400,000/year): PKR 116,000 base + 20% on PKR 200,000 excess over 2.2M = PKR 156,000/year (PKR 13,000/month) in FY 2026–27.",
          "Salaried surcharge above PKR 10,000,000/year: Abolished for FY 2026–27 (9% applies only in prior FY 2025–26).",
        ],
      },
      {
        id: "worked-monthly-example",
        heading: "Worked Take-Home Pay Calculation & Effective Tax Rate",
        paragraphs: [
          "Notice the sharp difference between marginal tax rate and effective tax rate. Suppose a mid-level engineer earns PKR 180,000 per month (PKR 2,160,000 per year). Even though their top rupees sit in the 11% marginal slab, their first PKR 600,000 is completely tax-free and the next PKR 600,000 is taxed at just 1%.",
          "As a result, total annual tax is PKR 6,000 + 11% of PKR 960,000 (PKR 105,600) = PKR 111,600 per year, or PKR 9,300 per month. That equals an effective tax rate of only 5.17% of gross salary—less than half the headline 11% slab rate.",
        ],
        tip: "Use Docly's Pakistan Salary & Freelancer Tax Calculator to inspect both your marginal bracket and your true effective percentage, or enter a custom effective rate if your company applies medical allowance exemptions.",
      },
      {
        id: "allowances-and-credits",
        heading: "Allowances, Bonuses & Tax Credits That Change Your Payslip",
        paragraphs: [
          "Not every rupee on an offer letter is taxed identically. Under standard provisions, medical allowance up to 10% of basic salary (where free medical facility is not provided) may qualify for exemption depending on payroll structuring, while annual Eid or performance bonuses push total annual taxable income upward in the months received.",
          "Additionally, salaried individuals who donate to approved charitable institutions, contribute to approved Voluntary Pension Schemes (VPS), or pay advance withholding tax on mobile bills, vehicles, and bank transfers can claim those adjustable withholding credits when filing annual returns on FBR IRIS.",
        ],
        bullets: [
          "Keep annual salary tax certificates (withholding statements) from HR every July.",
          "Download telecom tax certificates from Jazz, Zong, Telenor, or Ufone apps before filing.",
          "Verify any Finance Act mid-year amendments on official FBR notices before finalizing returns.",
          "Check Active Taxpayer List (ATL) status before paying vehicle tokens or property transfers to avoid higher non-filer rates.",
        ],
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "Salana 6 lakh (mahana 50 hazar) tak tankhwa par koi tax nahi hai. Agar salary agle slab mein jaye to sirf izafi raqam par naya rate lagta hai, poori salary par nahi.",
      urdu: "سالانہ چھ لاکھ روپے تک تنخواہ ٹیکس سے مستثنیٰ ہے؛ اضافی آمدنی پر ہی اگلا سلیب لاگو ہوتا ہے۔",
    },
    faqs: [
      {
        question: "Is gross salary or basic salary taxed by FBR?",
        answer:
          "Generally total gross salary including cash allowances is taxable, except specifically exempt allowances (such as qualifying medical allowance up to 10% of basic pay). Confirm with your HR payroll policy.",
      },
      {
        question: "What happens if I switch jobs mid-year?",
        answer:
          "Give your new employer's payroll team your prior salary and tax-deducted certificate from the same July–June fiscal year so monthly deductions stay accurate.",
      },
      {
        question: "Does Docly store my salary figures?",
        answer:
          "No. All slab math executes instantaneously in your browser memory with zero network transmission.",
      },
      {
        question: `Are the ${ACTIVE_TAX.fiscalYear} slabs guaranteed for future budgets?`,
        answer:
          `Docly defaults to ${ACTIVE_TAX.fiscalYear} reference slabs and lets you switch directly to prior tax years inside the calculator whenever comparing historical payroll or preparing returns for a different fiscal year.`,
      },
    ],
  },
  {
    slug: "pseb-freelancer-export-tax-025-vs-1-percent",
    metaTitle: "PSEB Freelancer Tax: 0.25% vs 1% Explained",
    headline: "Freelancer Export Tax in Pakistan: 0.25% PSEB vs 1% Standard Rate",
    description:
      "Compare Pakistan's 0.25% PSEB IT export tax with the 1% standard foreign remittance withholding rate, PRC rules, and documentation tips.",
    category: "finance",
    categoryLabel: "Pakistan Finance",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    primaryToolId: "tax-calculator",
    relatedToolIds: ["document-converter", "pdf-editor", "invoice-generator"],
    relatedGuideSlugs: [
      "pakistan-fbr-salary-tax-slabs-fy-2025-26-explained",
      "zakat-nisab-calculation-gold-silver-investments-pakistan",
      "convert-pdf-to-word-and-word-to-pdf-privately",
    ],
    keywords: [
      "pseb freelancer tax 0.25",
      "pakistan it export tax 1 percent",
      "freelancer tax calculator pakistan",
      "prc code 9186 freelancer",
      "upwork fiverr tax pakistan",
    ],
    quickTakeaways: [
      "Qualifying IT and IT-enabled services (ITeS) export remittances brought into Pakistan through banking channels receive concessional final tax treatment.",
      "Unregistered IT exporters generally face 1% withholding tax at bank credit, whereas valid PSEB-registered freelancers/companies qualify for 0.25%.",
      "On USD 3,000/month (roughly PKR 840,000/month), PSEB registration saves roughly PKR 6,300 every month compared to the 1% tier.",
      "Always preserve bank Proceeds Realization Certificates (PRCs) and accurate purpose codes (such as 9186) when receiving client funds.",
    ],
    intro: [
      "Pakistan's remote developers, designers, video editors, and agencies bringing foreign exchange through platforms like Upwork, Fiverr, Payoneer, Wise, or direct SWIFT wire transfers enjoy one of the most competitive tax regimes in the region—yet many freelancers still lose four times more tax than necessary simply because they skip PSEB registration or misclassify remittances.",
      "Understanding the difference between the 1% standard IT export withholding tier and the 0.25% Pakistan Software Export Board (PSEB) rate helps you keep more of your hard-earned dollars legally while staying compliant on FBR IRIS.",
    ],
    sections: [
      {
        id: "025-vs-1-percent-math",
        heading: "Side-by-Side Comparison: 0.25% PSEB vs 1% Non-PSEB",
        paragraphs: [
          "Under Section 154A reference rules for IT and ITeS exports, your Pakistani commercial bank automatically deducts withholding tax when foreign client proceeds settle in PKR. Without active PSEB registration on file with your bank, the deduction is 1% of gross export proceeds. With valid PSEB registration linked to your bank, that rate drops to 0.25%—a 75% tax reduction.",
          "Let's look at concrete numbers: suppose you bring home PKR 10,000,000 per year in software or creative exports. At 1%, you pay PKR 100,000 in annual export tax. At 0.25% with PSEB, you pay just PKR 25,000—saving PKR 75,000 every year, far exceeding typical annual PSEB registration fees.",
        ],
        bullets: [
          "PKR 300,000/month exports: PKR 3,000/mo at 1% vs PKR 750/mo at 0.25% (saves PKR 27,000/year).",
          "PKR 800,000/month exports: PKR 8,000/mo at 1% vs PKR 2,000/mo at 0.25% (saves PKR 72,000/year).",
          "PKR 1,500,000/month exports: PKR 15,000/mo at 1% vs PKR 3,750/mo at 0.25% (saves PKR 135,000/year).",
        ],
      },
      {
        id: "prc-and-bank-setup",
        heading: "Why Purpose Codes & PRCs Matter More Than Screenshots",
        paragraphs: [
          "Platform dashboards from Upwork or Fiverr alone do not satisfy FBR compliance audits. What matters legally is the bank Proceeds Realization Certificate (PRC) showing foreign inward remittance credited for IT/computer/freelance services under the correct State Bank purpose code (commonly 9186 for software/IT services).",
          "If your funds arrive via Payoneer or personal remittance labeled as 'family support', banks will not classify them as IT export proceeds under Section 154A. Always maintain a clean freelancer bank account or sole-proprietor business account, request monthly PRCs as PDFs, and merge or organize them cleanly with Docly's PDF Merge & Split tool before tax season.",
        ],
        tip: "Ask your bank branch manager to confirm your PSEB certificate is updated in their remittance compliance system—otherwise the bank may continue deducting 1% even after you hold a valid PSEB certificate.",
      },
      {
        id: "local-vs-export-income",
        heading: "Mixing Local PKR Projects With Foreign USD Clients",
        paragraphs: [
          "Be careful if you also earn domestic income from Pakistani clients in PKR alongside foreign USD exports. Concessional 0.25% / 1% final tax applies strictly to qualifying foreign export proceeds realized through official banking channels—not local PKR consulting invoices, which fall under normal business or salaried tax provisions.",
          "Maintain separate clean folders for foreign export PRCs and domestic invoices so your annual return stays straightforward. Consult a qualified Pakistani tax advisor when mixing local and export revenue streams, and use Docly's Freelancer Export Tax tab to forecast both the 0.25% and 1% scenarios cleanly.",
        ],
      },
      {
        id: "annual-filing-checklist",
        heading: "Year-End FBR Filing Checklist for Remote Workers",
        paragraphs: [
          "Even when your bank already deducts 0.25% or 1% as final tax at remittance time, filing your annual income tax return and Wealth Statement on FBR IRIS keeps you on the Active Taxpayer List (ATL). Staying active saves substantial withholding penalties on local banking transactions, vehicle registrations, and property documentation.",
          "Before sitting down to file in September, gather twelve months of bank statements, every export PRC PDF, your valid PSEB certificate, and telecom/utility withholding certificates—merging multi-month PDF statements cleanly in Docly if your accountant requests a single packet.",
        ],
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "Agar aap foreign clients se IT ya freelance kaam ke paise mangwate hain to PSEB registration zaroor karwayein—is se bank tax 1% ke bajaye sirf 0.25% kat'ta hai aur har remittance ka PRC PDF mehfooz rakhein.",
      urdu: "فری لانسرز کے لیے PSEB رجسٹریشن سے برآمدی ٹیکس 1% کے بجائے صرف 0.25% لگتا ہے۔",
    },
    faqs: [
      {
        question: "Do individual freelancers qualify for PSEB registration, or only Pvt Ltd companies?",
        answer:
          "Individual freelancers can register directly on the official PSEB portal under the Freelancer category using CNIC, bank account details, and platform/client proof.",
      },
      {
        question: "What if my bank deducted 1% even though I have a PSEB certificate?",
        answer:
          "Submit your updated PSEB certificate to your bank's remittance desk so future credits deduct 0.25%. Speak with a tax consultant regarding year-end FBR IRIS reconciliation.",
      },
      {
        question: "Is the 0.25% export rate permanent?",
        answer:
          "Verify current Finance Act validity windows each July on official FBR and PSEB portals, as export tax incentives are governed by statutory Finance Act clauses.",
      },
      {
        question: "Can I estimate both salaried and freelance tax in one tool?",
        answer:
          "Yes—Docly's Tax Calculator includes dedicated tabs for both Salaried FBR Slabs and Freelancer 0.25% vs 1% comparisons.",
      },
    ],
  },
  {
    slug: "pakistan-electricity-bill-protected-vs-unprotected-slabs",
    metaTitle: "Pakistan Electricity Bill Slabs & Estimator",
    headline: "Pakistan Electricity Bill Slabs: Protected vs Unprotected Units Guide",
    description:
      "Learn how LESCO, KE, IESCO, MEPCO & FESCO calculate residential units, why crossing 200 units removes protected status for 6 months, and estimate bills.",
    category: "finance",
    categoryLabel: "Pakistan Finance",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    primaryToolId: "electricity-bill",
    relatedToolIds: ["tax-calculator"],
    relatedGuideSlugs: [
      "pakistan-fbr-salary-tax-slabs-fy-2025-26-explained",
      "zakat-nisab-calculation-gold-silver-investments-pakistan",
      "pta-mobile-tax-dirbs-imei-and-loan-emi-guide",
    ],
    keywords: [
      "wapda electricity bill slabs pakistan",
      "protected vs unprotected 200 units",
      "lesco ke iesco bill calculator",
      "201 units electricity bill jump",
      "pakistan Bijli bill estimator",
    ],
    quickTakeaways: [
      "Staying at or below 200 units consistently keeps a residential meter in the subsidized Protected category.",
      "Even one single month at 201+ units switches your meter to Unprotected status for the following 6 consecutive billing months.",
      "Beyond base unit tariff, monthly bills include Fuel Charges Adjustment (FCA), Electricity Duty, GST, TV Fee, and fixed/QTR charges.",
      "Use Docly's Electricity Bill Estimator with editable tariff/FCA fields to match your specific DISCO (LESCO, KE, IESCO, MEPCO, FESCO) bill.",
    ],
    intro: [
      "Few surprises sting household budgets in Pakistan quite like watching an electricity bill nearly double when monthly consumption creeps from 198 units to 205 units. Social media is full of rumours about 'one extra unit costing tens of thousands of rupees', yet the real billing formula is completely structured once you know how DISCOs classify Protected vs Unprotected slabs.",
      "Whether your meter belongs to LESCO, K-Electric (KE), IESCO, MEPCO, FESCO, GEPCO, PESCO, or HESCO, knowing how unit tiers, Fuel Charges Adjustment (FCA), and taxes stack together lets you track your meter mid-month and avoid accidental slab jumps.",
    ],
    sections: [
      {
        id: "protected-vs-unprotected-rule",
        heading: "Why Unit 201 Triggers a Massive Bill Jump (The 6-Month Rule)",
        paragraphs: [
          "Residential single-phase meters in Pakistan fall into two broad buckets: Protected (consistently consuming <= 200 units/month over the previous 6 months) and Unprotected (consuming > 200 units even once within the rolling 6-month window).",
          "In Protected status, units 1–100 and 101–200 are billed at heavily subsidized rates. The moment you hit 201 units in July, two things happen simultaneously: first, you lose Protected status for that month's entire consumption (units 1–200 jump up to unprotected rates, plus units 201–300 enter the higher tier); second, your meter remains Unprotected for the next six months even if you drop back to 150 units in August.",
        ],
        bullets: [
          "1–100 & 101–200 Protected: Lowest subsidized residential tiers when 6-month history stays <= 200 units.",
          "201–300, 301–700 & 700+ Unprotected: Steeper tariff bands, plus higher fixed monthly meter charges on upper slabs.",
          "Pro-tip: Check your meter reading every Friday in summer so one extra AC hour does not push unit 199 over 201.",
        ],
      },
      {
        id: "beyond-base-units",
        heading: "Understanding FCA, QTR Tariff Adjustment, GST & Fixed Charges",
        paragraphs: [
          "Your total payable bill is never just `(Units × Base Rate)`. Around half of the surprises on Pakistani bills come from per-unit surcharges and taxes stacked onto the Energy Cost.",
          "Fuel Charges Adjustment (FCA) reflects monthly national fuel cost changes approved by NEPRA and can add or occasionally credit rupees per unit based on an earlier month's consumption. On top of that sit Quarterly Tariff Adjustments (QTR), fixed meter charges, 1.5% Electricity Duty, PKR 35 PTV fee, general sales tax (GST), and further/income tax on high bills above PKR 25,000 for non-filers.",
        ],
        tip: "Because NEPRA revises FCA and base tariffs periodically, Docly's Electricity Bill Estimator lets you edit the FCA per-unit rate, fixed charges, and tax multipliers directly from your previous month's physical bill.",
      },
      {
        id: "reading-meter-early",
        heading: "How to Track Mid-Month Units & Stay Under Your Target Slab",
        paragraphs: [
          "Look at your last bill's 'Previous Reading' and 'Reading Date'. Walk out to your digital meter halfway through the month, press the display button until cumulative kWh appears, and subtract your last billed reading. Dividing by days elapsed tells you your daily unit burn rate.",
          "If you average 6.2 units/day (about 186 units/month), you are safe under 200. If heat pushes you to 8 units/day, adjusting inverter AC temperatures to 26°C, running water pumps off-peak, and unplugging idle UPS inverters keeps you safely inside budget.",
          "For households consistently hovering around 190–220 units during peak summer months, shifting heavy daytime ironing or laundry into cooler morning slots and keeping refrigerator door seals tight often saves the 15–20 units needed to protect an entire six-month Protected slab streak. Tracking consumption once a week on your phone takes thirty seconds and prevents unpleasant surprises when the monthly SMS alert arrives.",
        ],
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "Agar aap ka bill 200 units ke qareeb rehta hai to har hafte meter reading check karein. Ek martaba 201 units par jane se agle 6 maheene tak Protected slab khatam ho jata hai.",
      urdu: "200 یونٹس سے اوپر جانے پر اگلے 6 ماہ کے لیے پروٹیکٹڈ سلیب ختم ہو جاتا ہے، اس لیے میٹر باقاعدگی سے چیک کریں۔",
    },
    faqs: [
      {
        question: "Why is my bill different from the estimator by a few hundred rupees?",
        answer:
          "Monthly NEPRA Fuel Charges Adjustments (FCA), arrears, installments, or non-filer withholding tax above PKR 25,000 vary by DISCO and billing cycle. Plug your bill's exact FCA and fixed charge values into Docly's estimator for a close match.",
      },
      {
        question: "Does off-peak vs peak timing apply to standard single-phase home meters?",
        answer:
          "Time-of-Use (Peak / Off-Peak) meters mainly apply to 3-phase connections (5 kW+ load or EV/solar net metering). Standard single-phase residential meters use total monthly unit slabs.",
      },
      {
        question: "How long does it take to regain Protected status after crossing 200 units once?",
        answer:
          "Typically 6 consecutive billing months staying at or below 200 units/month are required before Protected eligibility restores.",
      },
      {
        question: "Does Docly store my meter number or bill amounts?",
        answer:
          "No. Docly does not even ask for a meter reference number—everything calculates locally on your device.",
      },
    ],
  },
  {
    slug: "zakat-nisab-calculation-gold-silver-investments-pakistan",
    metaTitle: "Zakat & Nisab Calculator Guide Pakistan",
    headline: "How to Calculate Zakat in Pakistan: Gold, Silver, Cash & Debts",
    description:
      "Step-by-step Zakat calculation guide covering Nisab thresholds (87.48g gold vs 612.36g silver), bank savings, stocks, and deductible liabilities.",
    category: "finance",
    categoryLabel: "Pakistan Finance",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    primaryToolId: "finance-calculators",
    relatedToolIds: ["tax-calculator"],
    relatedGuideSlugs: [
      "pakistan-fbr-salary-tax-slabs-fy-2025-26-explained",
      "pseb-freelancer-export-tax-025-vs-1-percent",
      "pta-mobile-tax-dirbs-imei-and-loan-emi-guide",
    ],
    keywords: [
      "zakat calculator pakistan",
      "nisab gold vs silver pakistan",
      "how to calculate 2.5 percent zakat",
      "zakat on gold jewelry and savings",
      "zakat deductible liabilities",
    ],
    quickTakeaways: [
      "Zakat is 2.5% (1/40th) of net zakatable wealth held above Nisab for one full lunar year (Hawl).",
      "Standard Nisab weights are 87.48 grams (7.5 tola) of gold or 612.36 grams (52.5 tola) of silver.",
      "Because silver's market value is much lower than gold's in Pakistan, using the silver Nisab threshold includes cash and mixed savings—consult your preferred scholar if unsure which threshold to apply.",
      "Subtract immediate due debts and bills from gross zakatable assets before multiplying by 2.5%.",
    ],
    intro: [
      "Every Ramadan—or on whichever personal Islamic lunar anniversary date a household chooses—families sit down with notebooks and calculators to work out Zakat accurately across cash accounts, gold jewelry, silver, mutual funds, prize bonds, and business inventory.",
      "Common doubts always surface: Should I use the gold Nisab or silver Nisab? How do I value 22-karat vs 24-karat gold? Can I deduct an upcoming credit card bill or home loan installment? Having a structured checklist and transparent 2.5% calculator removes guesswork so you fulfill your obligation with confidence.",
    ],
    sections: [
      {
        id: "gold-vs-silver-nisab",
        heading: "Understanding Gold Nisab (87.48 g) vs Silver Nisab (612.36 g)",
        paragraphs: [
          "Nisab is the minimum net wealth threshold above which Zakat becomes obligatory after holding wealth for one full lunar year (354 days). Classical Islamic jurisprudence sets two benchmarks: 87.48 grams (7.5 tola) of gold or 612.36 grams (52.5 tola) of silver.",
          "Historically, gold and silver values tracked relatively closely. In modern markets, 52.5 tola of silver costs far less in PKR than 7.5 tola of gold (often in the hundreds of thousands of rupees versus millions for gold). In Pakistan, government bank Zakat deductions follow the annual State Bank/Ministry announcement based on silver Nisab, and many scholars advise using the silver Nisab whenever someone holds mixed cash, bank balances, and investments so charitable obligations benefit the poor.",
        ],
        bullets: [
          "Pure Gold Only (no cash/investments): Many scholars apply the 7.5 tola (87.48 g) gold threshold.",
          "Cash, Savings, Stocks, or Mixed Gold + Cash: Most Hanafi scholars in Pakistan apply the 52.5 tola (612.36 g) silver threshold.",
          "In Docly's Zakat Calculator, you can pick today's live local gold or silver market price per gram/tola to compute your exact Nisab threshold.",
        ],
      },
      {
        id: "what-counts-as-zakatable",
        heading: "Assets Included vs Assets Excluded From Zakat",
        paragraphs: [
          "Zakat applies to liquid wealth, savings, precious metals, and trade inventory—not personal-use items you live in or drive every day. Include cash in hand, checking/savings bank balances, foreign currency accounts (converted at current PKR rate), gold and silver at current resale value, shares/mutual funds held for investment or resale, and receivable loans you expect repaid.",
          "Exclude your personal residence, daily-use car, household furniture, electronics, and tools of your trade. If you own an investment plot or rental property, scholars generally exempt the building structure itself while including accumulated net rental cash and full resale value of plots bought specifically for trading/flipping.",
        ],
      },
      {
        id: "deducting-liabilities",
        heading: "Deducting Short-Term Liabilities Before Multiplying by 2.5%",
        paragraphs: [
          "Before taking 2.5%, subtract short-term debts and expenses due right away: unpaid utility bills, credit card balances, borrowed money due back, or this month's/year's immediate due loan installment (though scholars advise against deducting the entire 20-year principal of a long-term mortgage all at once).",
          "Once Net Zakatable Wealth = (Total Cash + Gold/Silver Value + Investments + Trade Goods) − (Due Liabilities), compare that number against your chosen Nisab threshold. If Net Wealth >= Nisab, Zakat Due = Net Wealth × 0.025.",
          "Finally, double-check gold purity when weighing family jewelry: 22-karat jewelry contains roughly 91.6% pure gold and 21-karat contains 87.5%, so asking a trusted jeweler for the pure-gold equivalent weight or resale quote ensures you neither underpay nor miscalculate. Keeping a simple yearly spreadsheet or saved calculation note makes future lunar-year Zakat reviews quick, accurate, and stress-free for your whole household.",
        ],
        tip: "If your bank already deducted 2.5% Zakat at source from a savings account on 1st Ramadan, remember not to double-count that exact deducted balance in your manual sheet.",
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "Zakat nikalne ke liye cash, bank balance, sona, chandi aur investments jama karein, fori ada karne wale qarze manfi karein, aur agar raqam Nisab se zyada ho to 2.5% Zakat calculate karein.",
      urdu: "زکوٰۃ کے لیے نقدی، سونا چاندی اور سرمایہ کاری جمع کر کے واجب الادا قرض منفی کریں اور کل رقم کا 2.5% نکالیں۔",
    },
    faqs: [
      {
        question: "Should gold jewelry be valued at purchase price or current resale value?",
        answer:
          "Use today's current market resale value for the actual gold purity (e.g., 21K or 22K weight) on your Zakat due date—not what you paid years ago.",
      },
      {
        question: "Is 1 tola equal to 11.664 grams in Pakistan?",
        answer:
          "Yes, the standard Pakistani tola equals 11.664 grams (so 7.5 tola = 87.48 g gold and 52.5 tola = 612.36 g silver).",
      },
      {
        question: "Does Docly keep track of my assets or bank numbers?",
        answer:
          "Never. All Zakat inputs stay exclusively in your local browser session and vanish when you close the page.",
      },
      {
        question: "Can I verify complex business inventory or property rulings with a scholar?",
        answer:
          "Yes—always consult a qualified Mufti or scholar for specialized business partnerships, long-term mortgages, or agricultural produce (Ushr).",
      },
    ],
  },
  {
    slug: "pta-mobile-tax-dirbs-imei-and-loan-emi-guide",
    metaTitle: "PTA Mobile Tax (*8484#) & Loan EMI Guide",
    headline: "PTA Mobile Tax (DIRBS / *8484#) & Bank Loan EMI Guide for Pakistan",
    description:
      "Check how PTA Passport vs CNIC mobile registration taxes work in Pakistan, verify IMEI via *8484#, and plan monthly car or home loan EMIs cleanly.",
    category: "finance",
    categoryLabel: "Pakistan Finance",
    publishedAt: "2026-12-18",
    updatedAt: "2026-12-18",
    primaryToolId: "finance-calculators",
    relatedToolIds: ["cnic-print"],
    relatedGuideSlugs: [
      "pakistan-fbr-salary-tax-slabs-fy-2025-26-explained",
      "zakat-nisab-calculation-gold-silver-investments-pakistan",
      "cnic-front-back-a4-print-size-guide",
    ],
    keywords: [
      "pta mobile tax calculator pakistan",
      "dirbs 8484 imei check",
      "passport vs cnic pta tax",
      "car loan emi calculator pakistan",
      "monthly installment markup calculator",
    ],
    quickTakeaways: [
      "Always verify a phone's IMEI status via SMS to 8484 or dial *8484# before buying any imported or used smartphone in Pakistan.",
      "Travellers registering a device within the 60-day arrival window on a valid Passport typically pay lower duty than standard CNIC registration.",
      "Final PTA duty is assessed strictly by FBR Customs valuation in USD at daily exchange rates—always confirm your exact PSID quote via *8484# before paying.",
      "For car or home financing, compare total markup paid over 3 vs 5 vs 7 years using an EMI breakdown rather than looking only at the monthly installment.",
    ],
    intro: [
      "Buying a smartphone from abroad—or shopping for a car or home appliance on bank installments in Pakistan—involves two very practical financial checks: figuring out how much PTA DIRBS customs duty a phone will cost before your SIM stops working after 60 days, and understanding what a monthly bank EMI actually costs once markup compounds over several years.",
      "Both calculations are often obscured by outdated blog tables or vague showroom monthly numbers. Here is how to verify official PTA status safely and evaluate loan EMIs before signing paperwork.",
    ],
    sections: [
      {
        id: "how-pta-dirbs-works",
        heading: "How PTA DIRBS & Passport vs CNIC Tax Tiers Work",
        paragraphs: [
          "Pakistan's Device Identification Registration and Blocking System (DIRBS) tracks every cellular IMEI connecting to Jazz, Zong, Telenor, or Ufone networks. An unregistered imported phone works for a temporary 60-day grace period on a local SIM before cellular service locks until FBR customs duty is paid.",
          "FBR assigns fixed duty tiers based on the phone's official customs valuation bracket in US Dollars (from budget devices under $30 up to flagship tiers above $500), adjusted for whether you register on a Passport (within 60 days of international arrival) or standard CNIC. Note that dual-SIM phones require registering both IMEIs together under a single application.",
        ],
        bullets: [
          "Dial `*8484#` on your phone or send the 15-digit IMEI via SMS to `8484` to check PTA compliance.",
          "Check `*#06#` on the phone screen and match IMEI numbers against the retail box.",
          "Generate an official PSID challan through `*8484#` or `dirbs.pta.gov.pk` and pay via JazzCash, Easypaisa, or banking app.",
        ],
        tip: "Never pay cash to a random shopkeeper promising 'patched IMEI' or 'VIP approval'—tampering with IMEI is illegal and often stops working after software updates.",
      },
      {
        id: "planning-loan-emi",
        heading: "Planning Car, Bike & Home Loan EMIs Without Markup Traps",
        paragraphs: [
          "When banks or showrooms advertise a low monthly installment, they frequently stretch the loan tenure to 5 or 7 years. While stretching tenure lowers the monthly EMI, it dramatically inflates the total markup you pay over the life of the loan.",
          "Using Docly's Loan / Car / Home EMI Calculator, plug in your financed principal (vehicle price minus down payment), annual markup rate (for example, KIBOR + spread), and compare 36 months versus 60 months side by side. Seeing 'Total Markup Payable' right next to 'Monthly Installment' helps you decide whether a slightly larger down payment saves hundreds of thousands of rupees.",
          "As a practical household rule of thumb, keep total monthly loan EMIs comfortably below 30%–35% of reliable monthly take-home pay so sudden utility spikes, school fee increases, or family medical expenses never trigger late-payment penalties. Running a sensitivity check with +2% markup rate inside Docly's EMI calculator also helps when evaluating variable KIBOR-linked financing offers or deciding whether to shorten tenure by twelve months to cut overall interest charges.",
        ],
        bullets: [
          "Monthly EMI formula uses reducing-balance amortization so each installment pays interest on remaining principal plus principal reduction.",
          "Higher down payments reduce both monthly EMI and cumulative markup.",
          "Remember to factor comprehensive insurance and processing fees separately when comparing bank car lease quotes.",
          "Confirm whether the bank uses fixed markup or variable KIBOR-linked markup that resets every 6–12 months.",
        ],
      },
    ],
    urduTip: {
      heading: "Quick Urdu & Roman Urdu Tip",
      romanUrdu:
        "Naya ya imported phone kharidne se pehle `*#06#` se IMEI nikal kar `8484` par check karein. Bank car ya home loan lene se pehle sirf mahana qist nahi balke total markup bhi zaroor dekhein.",
      urdu: "فون خریدنے سے پہلے 8484 پر IMEI چیک کریں اور قرض لینے سے پہلے کل مارک اپ کا حساب ضرور لگائیں۔",
    },
    faqs: [
      {
        question: "Why does Docly call its PTA tool an estimator instead of an exact challan?",
        answer:
          "PTA customs duties depend on FBR Customs' internal USD valuation of each exact phone model and daily exchange rates. Always generate your official PSID via *8484# for exact rupee amounts.",
      },
      {
        question: "Can I use my Passport if I returned to Pakistan more than 60 days ago?",
        answer:
          "Generally Passport concessional registration requires entry within the allowed window verified via FIA travel records; otherwise standard CNIC registration applies.",
      },
      {
        question: "How does a 5-year vs 3-year loan affect total markup?",
        answer:
          "Extending a loan from 3 years to 5 years lowers the monthly EMI, yet typically increases total markup paid by roughly 65% to 75% at the same annual rate.",
      },
      {
        question: "Do I need an internet connection to run Docly's Zakat, PTA, or EMI calculators?",
        answer:
          "Once loaded, all calculations execute locally in your browser without sending personal financial inputs anywhere.",
      },
    ],
  },
];
