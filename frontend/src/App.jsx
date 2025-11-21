import { useState, useRef } from "react";
import AllocationChart from "./AllocationChart";

function App() {
  const [form, setForm] = useState({
    age: "",
    gender: "Male",
    income: "",
    married: false,
    spouseIncome: "",
    kids: "",
    ownsHouse: false,
    longTermDebt: false
  });

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const advisorRef = useRef(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleBooleanChange(name, value) {
    setForm((prev) => ({ ...prev, [name]: value === "true" }));
  }

  function handleGetStarted() {
    if (advisorRef.current) {
      advisorRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    const ageNum = Number(form.age);
    const incomeNum = Number(form.income || 0);
    const spouseIncomeNum = Number(form.spouseIncome || 0);
    const kidsNum = Number(form.kids || 0);

    if (!ageNum || ageNum <= 0) {
      setError("Please enter a valid age.");
      return;
    }
    if (Number.isNaN(incomeNum) || incomeNum < 0) {
      setError("Please enter a valid non-negative income.");
      return;
    }
    if (Number.isNaN(spouseIncomeNum) || spouseIncomeNum < 0) {
      setError("Please enter a valid non-negative spouse income.");
      return;
    }
    if (Number.isNaN(kidsNum) || kidsNum < 0) {
      setError("Please enter a valid non-negative number of kids.");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: ageNum,
          gender: form.gender,
          income: incomeNum,
          married: form.married,
          spouseIncome: spouseIncomeNum,
          kids: kidsNum,
          ownsHouse: form.ownsHouse,
          longTermDebt: form.longTermDebt
        })
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Request failed");
      }

      const data = await res.json();
      setResult(data.recommendation);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-root">
      {/* HERO / COMPANY OVERVIEW */}
      <header className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Robo - Advisor Chatbot</h1>
          <p className="hero-subtitle">
            A simple, rules-based robo-advisor chatbot that tailors your equity and
            fixed-income mix to your age and financial profile. Built as a full-stack
            fintech prototype.
          </p>

          <ul className="hero-features">
            <li>✔ Life-stage aware asset allocation</li>
            <li>✔ Considers income, family, home ownership & debt</li>
            <li>✔ Clear visualization of your glide path over time</li>
          </ul>

          <button className="primary-btn" onClick={handleGetStarted}>
            Get Started
          </button>
        </div>

        {/* Visual "picture" area */}
        <div className="hero-visual">
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />

          <div className="chat-phone">
            <div className="chat-header">Robo - Advisor Chatbot</div>
            <div className="chat-body">
              <div className="chat-bubble user">
                Hi, I&apos;m 26 with a 60k income. How should I invest?
              </div>
              <div className="chat-bubble bot">
                Based on your profile, I&apos;d start with a{" "}
                <strong>65% equity / 35% fixed income</strong> mix and
                gradually shift to more bonds over time.
              </div>
              <div className="chat-bubble user">
                What if I buy a house and have a mortgage?
              </div>
              <div className="chat-bubble bot">
                Owning a home and taking on long-term debt typically lowers your risk
                capacity, so I&apos;ll tilt slightly more toward fixed income.
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ADVISOR SECTION */}
      <main ref={advisorRef} className="advisor-section">
        <section className="advisor-card">
          <h2>Your Personalized Allocation</h2>
          <p className="advisor-intro">
            Enter a few basic details and Robo - Advisor Chatbot will generate a
            rule-based allocation path that gradually shifts risk as you move toward
            retirement.
          </p>

          <div className="advisor-layout">
            <form className="advisor-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <label>
                  Age
                  <input
                    type="number"
                    name="age"
                    value={form.age}
                    onChange={handleChange}
                    placeholder="e.g., 30"
                  />
                </label>
                <label>
                  Gender
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label>
                  Current Income
                  <input
                    type="number"
                    name="income"
                    value={form.income}
                    onChange={handleChange}
                    placeholder="e.g., 60000"
                  />
                </label>
                <label>
                  Married?
                  <select
                    name="married"
                    value={String(form.married)}
                    onChange={(e) =>
                      handleBooleanChange("married", e.target.value)
                    }
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label>
                  Spouse Income
                  <input
                    type="number"
                    name="spouseIncome"
                    value={form.spouseIncome}
                    onChange={handleChange}
                    placeholder="0 if not applicable"
                  />
                </label>
                <label>
                  Number of Kids
                  <input
                    type="number"
                    name="kids"
                    value={form.kids}
                    onChange={handleChange}
                    placeholder="0"
                  />
                </label>
              </div>

              <div className="form-row">
                <label>
                  Own a House?
                  <select
                    name="ownsHouse"
                    value={String(form.ownsHouse)}
                    onChange={(e) =>
                      handleBooleanChange("ownsHouse", e.target.value)
                    }
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </label>
                <label>
                  Long-Term Debt?
                  <select
                    name="longTermDebt"
                    value={String(form.longTermDebt)}
                    onChange={(e) =>
                      handleBooleanChange("longTermDebt", e.target.value)
                    }
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </label>
              </div>

              <button type="submit" className="primary-btn full-width">
                Generate Recommendation
              </button>

              {error && <p className="error-text">{error}</p>}
            </form>

            <div className="advisor-result">
              {!result && (
                <p className="advisor-placeholder">
                  Complete the form and click{" "}
                  <strong>Generate Recommendation</strong> to see your
                  allocation path.
                </p>
              )}

              {result && (
                <>
                  <div className="result-summary">
                    <h3>Summary</h3>
                    <p>
                      Planning horizon:{" "}
                      <strong>{result.remainingYears} years</strong>
                    </p>
                    <p>
                      Age range covered:{" "}
                      <strong>
                        {result.years[0]} –{" "}
                        {result.years[result.years.length - 1]}
                      </strong>
                    </p>
                    <p>
                      Starting mix:{" "}
                      <strong>
                        {result.equityAllocation[0].toFixed(1)}% Equity /{" "}
                        {result.fixedIncomeAllocation[0].toFixed(1)}% Fixed Income
                      </strong>
                    </p>
                  </div>

                  <AllocationChart result={result} />
                </>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>Robo - Advisor Chatbot • Academic full-stack project demo</p>
      </footer>
    </div>
  );
}

export default App;
