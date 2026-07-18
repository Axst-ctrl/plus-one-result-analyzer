"use client";

import { useMemo, useState } from "react";

type Subject = { name: string; short: string; ceMax: number; teMax: number; color: string };
type Marks = Record<string, { ce: string; te: string }>;

const subjects: Subject[] = [
  { name: "Mathematics", short: "MA", ceMax: 20, teMax: 60, color: "#7357e8" },
  { name: "Physics", short: "PH", ceMax: 20, teMax: 60, color: "#168f78" },
  { name: "Chemistry", short: "CH", ceMax: 20, teMax: 60, color: "#e26b44" },
  { name: "Computer Science", short: "CS", ceMax: 20, teMax: 60, color: "#3478d4" },
  { name: "Malayalam", short: "ML", ceMax: 20, teMax: 80, color: "#c04d87" },
  { name: "English", short: "EN", ceMax: 20, teMax: 80, color: "#b17b22" },
];

const emptyMarks = Object.fromEntries(subjects.map((s) => [s.name, { ce: "", te: "" }]));
const num = (value: string) => (value === "" ? 0 : Number(value));
const pct = (value: number, max: number) => (max ? (value / max) * 100 : 0);
const grade = (percentage: number) => {
  if (percentage >= 90) return "A+";
  if (percentage >= 80) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 50) return "C+";
  if (percentage >= 40) return "C";
  if (percentage >= 30) return "D+";
  return "D";
};

export default function Home() {
  const [marks, setMarks] = useState<Marks>(emptyMarks);

  const results = useMemo(() => subjects.map((subject) => {
    const ce = num(marks[subject.name].ce);
    const te = num(marks[subject.name].te);
    const total = ce + te;
    const totalMax = subject.ceMax + subject.teMax;
    const tePercentage = pct(te, subject.teMax);
    const totalPercentage = pct(total, totalMax);
    return { ...subject, ce, te, total, totalMax, tePercentage, totalPercentage };
  }), [marks]);

  const summary = useMemo(() => {
    const ce = results.reduce((sum, row) => sum + row.ce, 0);
    const te = results.reduce((sum, row) => sum + row.te, 0);
    const total = ce + te;
    const teMax = subjects.reduce((sum, row) => sum + row.teMax, 0);
    const totalMax = subjects.reduce((sum, row) => sum + row.ceMax + row.teMax, 0);
    return { ce, te, total, teMax, totalMax, tePercentage: pct(te, teMax), totalPercentage: pct(total, totalMax) };
  }, [results]);

  const updateMark = (subject: Subject, field: "ce" | "te", value: string) => {
    const max = field === "ce" ? subject.ceMax : subject.teMax;
    if (value !== "" && (!/^\d{0,3}(\.\d{0,2})?$/.test(value) || Number(value) > max)) return;
    setMarks((current) => ({ ...current, [subject.name]: { ...current[subject.name], [field]: value } }));
  };

  return (
    <main>
      <header className="topbar">
        <div className="brand-mark">+1</div>
        <div>
          <p className="eyebrow">Kerala Higher Secondary</p>
          <h1>Plus One Result Analyzer</h1>
        </div>
        <button className="reset" onClick={() => setMarks(emptyMarks)} aria-label="Clear all entered marks">↻ <span>Clear all</span></button>
      </header>

      <section className="hero">
        <div>
          <p className="kicker">MARKS WORKSPACE</p>
          <h2>See the complete picture<br />behind your marks.</h2>
          <p className="intro">Enter CE and TE scores for all six subjects. Totals, percentages, and grades update instantly.</p>
        </div>
        <div className="overall-card">
          <div className="ring" style={{ "--progress": `${summary.totalPercentage * 3.6}deg` } as React.CSSProperties}>
            <div><strong>{summary.totalPercentage.toFixed(1)}%</strong><span>OVERALL</span></div>
          </div>
          <div className="overall-text"><span>Overall grade</span><strong>{grade(summary.totalPercentage)}</strong><small>{summary.total} of {summary.totalMax} marks</small></div>
        </div>
      </section>

      <section className="summary-grid" aria-label="Overall result summary">
        <article><span>CE TOTAL</span><strong>{summary.ce}<small> / 120</small></strong><em>Continuous evaluation</em></article>
        <article><span>TE TOTAL</span><strong>{summary.te}<small> / {summary.teMax}</small></strong><em>{summary.tePercentage.toFixed(1)}% · Grade {grade(summary.tePercentage)}</em></article>
        <article className="accent"><span>COMBINED TOTAL</span><strong>{summary.total}<small> / {summary.totalMax}</small></strong><em>{summary.totalPercentage.toFixed(1)}% · Grade {grade(summary.totalPercentage)}</em></article>
      </section>

      <section className="sheet">
        <div className="sheet-heading">
          <div><p className="kicker">SUBJECT BREAKDOWN</p><h3>Enter your marks</h3></div>
          <div className="legend"><span><i className="ce-dot" /> CE</span><span><i className="te-dot" /> TE</span></div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Subject</th><th>CE score</th><th>TE score</th><th>Total</th><th>TE result</th><th>Overall result</th></tr></thead>
            <tbody>{results.map((row) => (
              <tr key={row.name}>
                <td><div className="subject"><b style={{ background: row.color }}>{row.short}</b><span><strong>{row.name}</strong><small>CE {row.ceMax} + TE {row.teMax}</small></span></div></td>
                <td><label><input aria-label={`${row.name} CE marks out of ${row.ceMax}`} inputMode="decimal" placeholder="0" value={marks[row.name].ce} onChange={(e) => updateMark(row, "ce", e.target.value)} /><span>/ {row.ceMax}</span></label></td>
                <td><label><input aria-label={`${row.name} TE marks out of ${row.teMax}`} inputMode="decimal" placeholder="0" value={marks[row.name].te} onChange={(e) => updateMark(row, "te", e.target.value)} /><span>/ {row.teMax}</span></label></td>
                <td><strong className="total-value">{row.total}</strong><small className="out-of">/ {row.totalMax}</small></td>
                <td><strong>{row.tePercentage.toFixed(1)}%</strong><span className="grade">{grade(row.tePercentage)}</span></td>
                <td><strong>{row.totalPercentage.toFixed(1)}%</strong><span className={`grade grade-${grade(row.totalPercentage).replace("+", "plus")}`}>{grade(row.totalPercentage)}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      <footer><p>Grades: A+ 90–100 · A 80–89 · B+ 70–79 · B 60–69 · C+ 50–59 · C 40–49 · D+ 30–39 · D below 30</p><span>Calculated instantly on your device</span></footer>
    </main>
  );
}
