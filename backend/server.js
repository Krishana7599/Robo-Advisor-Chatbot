// backend/server.js
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// ---------- ROBO-ADVISOR LOGIC (inline) ----------

function assetAllocation(yearsUntilEnd) {
  let equity, fixedIncome;

  if (yearsUntilEnd > 35) {
    equity = 75;
    fixedIncome = 25;
  } else if (yearsUntilEnd > 20) {
    equity = 55;
    fixedIncome = 45;
  } else if (yearsUntilEnd > 15) {
    equity = 45;
    fixedIncome = 55;
  } else if (yearsUntilEnd > 10) {
    equity = 35;
    fixedIncome = 65;
  } else {
    equity = 15;
    fixedIncome = 85;
  }

  return { equity, fixedIncome };
}

function adjustedAllocation(
  yearsUntilEnd,
  currentIncome,
  married,
  spouseIncome,
  kids,
  ownsHouse,
  longTermDebt
) {
  let { equity, fixedIncome } = assetAllocation(yearsUntilEnd);

  // Income
  if (currentIncome > 100000) {
    equity += 10;
    fixedIncome -= 10;
  } else if (currentIncome < 50000) {
    equity -= 10;
    fixedIncome += 10;
  }

  // Marital status
  if (married) {
    equity -= 5;
    fixedIncome += 5;
  }

  // Spouse income
  if (married && spouseIncome > 50000) {
    equity += 10;
    fixedIncome -= 10;
  }

  // Kids
  if (kids > 2) {
    equity -= 10;
    fixedIncome += 10;
  }

  // Home ownership
  if (ownsHouse) {
    equity += 10;
    fixedIncome -= 10;
  }

  // Long-term debt
  if (longTermDebt) {
    equity -= 10;
    fixedIncome += 10;
  }

  // Clamp 0–100
  equity = Math.max(0, Math.min(100, equity));
  fixedIncome = Math.max(0, Math.min(100, fixedIncome));

  // Normalize if > 100 total
  const total = equity + fixedIncome;
  if (total > 100) {
    equity = (equity / total) * 100;
    fixedIncome = (fixedIncome / total) * 100;
  }

  return { equity, fixedIncome };
}

// Simple remaining-years function (can replace later)
function getRemainingYears(age) {
  return 30; // placeholder: 30 years left
}

function calculateAllocationCurve(input) {
  const {
    age,
    income,
    married,
    spouseIncome,
    kids,
    ownsHouse,
    longTermDebt
  } = input;

  let yearsUntilEnd = getRemainingYears(age);
  const startAge = age;
  const endAge = age + yearsUntilEnd;

  const years = [];
  const equityAllocation = [];
  const fixedIncomeAllocation = [];

  for (let currentAge = startAge; currentAge <= endAge; currentAge++) {
    const { equity, fixedIncome } = adjustedAllocation(
      yearsUntilEnd,
      income,
      married,
      spouseIncome,
      kids,
      ownsHouse,
      longTermDebt
    );

    years.push(currentAge);
    equityAllocation.push(equity);
    fixedIncomeAllocation.push(fixedIncome);

    yearsUntilEnd -= 1;
  }

  return {
    remainingYears: getRemainingYears(age),
    years,
    equityAllocation,
    fixedIncomeAllocation
  };
}

// ---------- ROUTES ----------

// Test route
app.get("/", (req, res) => {
  res.send("Robo-Advisor API is running");
});

// Recommendation route
app.post("/api/recommendations", (req, res) => {
  const {
    age,
    gender, // kept for future use
    income,
    married,
    spouseIncome,
    kids,
    ownsHouse,
    longTermDebt
  } = req.body || {};

  if (!age || !gender || income == null) {
    return res
      .status(400)
      .json({ message: "age, gender and income are required" });
  }

  const curve = calculateAllocationCurve({
    age: Number(age),
    income: Number(income),
    married: Boolean(married),
    spouseIncome: Number(spouseIncome || 0),
    kids: Number(kids || 0),
    ownsHouse: Boolean(ownsHouse),
    longTermDebt: Boolean(longTermDebt)
  });

  res.json({
    message: "Recommendation generated",
    recommendation: curve
  });
});

// ---------- START SERVER ----------
app.listen(PORT, () => {
  console.log(`Backend listening on http://localhost:${PORT}`);
});
  
