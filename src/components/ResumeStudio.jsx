import React, { useState } from "react";
import { Sparkles, CheckCircle2, ArrowRight, ShieldCheck, Plane } from "lucide-react";

/**
 * ResumeStudio -- landing hero + template gallery for a college placement app.
 *
 * Design concept: a resume is the student's "boarding pass" into the
 * workforce. Template cards are styled like tickets -- perforated stub,
 * accent stripe, stamped ATS-safe mark -- instead of generic flat cards.
 */

const TEMPLATES = [
  { id: "banner_navy", name: "Banner Navy", accent: "#1B3A5C", family: "Banner" },
  { id: "banner_burgundy", name: "Banner Burgundy", accent: "#5C2430", family: "Banner" },
  { id: "accent_teal", name: "Accent Bar Teal", accent: "#2E6B6B", family: "Accent Bar" },
  { id: "accent_brass", name: "Accent Bar Brass", accent: "#96692A", family: "Accent Bar" },
  { id: "executive", name: "Executive", accent: "#1B3A5C", family: "Classic" },
  { id: "ivy_league", name: "Ivy League", accent: "#7A2E2E", family: "Classic" },
  { id: "technical", name: "Technical", accent: "#2E6B6B", family: "Mono" },
  { id: "modern_minimal", name: "Modern Minimal", accent: "#4B5A57", family: "Minimal" },
];

export default function ResumeStudio() {
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);

  return (
    <div className="rs-root">
      <style>{`
        .rs-root {
          --ink: #142033;
          --ink-soft: #3c4a63;
          --paper: #f5f4ef;
          --paper-raised: #ffffff;
          --brass: #a9793c;
          --brass-deep: #8a5f2a;
          --sage: #4f6f52;
          --line: #d9d5c8;
          --radius: 14px;
          background: var(--paper);
          color: var(--ink);
          font-family: "IBM Plex Sans", "Inter", -apple-system, sans-serif;
          min-height: 100%;
          padding: 0 0 64px;
        }
        .rs-root * { box-sizing: border-box; }
        .rs-serif { font-family: "Fraunces", "Georgia", serif; }
        .rs-mono { font-family: "IBM Plex Mono", "SF Mono", monospace; letter-spacing: 0.06em; }

        .rs-hero {
          max-width: 1080px;
          margin: 0 auto;
          padding: 72px 24px 40px;
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          gap: 48px;
          align-items: center;
        }
        @media (max-width: 860px) {
          .rs-hero { grid-template-columns: 1fr; padding-top: 48px; }
        }
        .rs-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 11.5px;
          text-transform: uppercase;
          color: var(--brass-deep);
          font-weight: 600;
          margin-bottom: 18px;
        }
        .rs-eyebrow::before {
          content: "";
          width: 22px;
          height: 1px;
          background: var(--brass-deep);
          display: inline-block;
        }
        .rs-headline {
          font-size: clamp(34px, 4.6vw, 54px);
          line-height: 1.05;
          font-weight: 600;
          margin: 0 0 18px;
          color: var(--ink);
        }
        .rs-headline em { font-style: italic; color: var(--brass-deep); }
        .rs-sub {
          font-size: 16.5px;
          line-height: 1.6;
          color: var(--ink-soft);
          max-width: 46ch;
          margin: 0 0 30px;
        }
        .rs-cta-row { display: flex; gap: 14px; flex-wrap: wrap; }
        .rs-btn {
          border: none;
          border-radius: 999px;
          padding: 13px 24px;
          font-size: 14.5px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
        }
        .rs-btn:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
        .rs-btn-primary { background: var(--ink); color: #fff; box-shadow: 0 1px 0 rgba(0,0,0,0.05); }
        .rs-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 20px -8px rgba(20,32,51,0.55); }
        .rs-btn-secondary { background: transparent; color: var(--ink); border: 1.5px solid var(--line); }
        .rs-btn-secondary:hover { border-color: var(--ink); }

        .rs-pass {
          background: var(--paper-raised);
          border-radius: var(--radius);
          box-shadow: 0 24px 48px -24px rgba(20,32,51,0.28);
          position: relative;
          overflow: hidden;
          border: 1px solid var(--line);
        }
        .rs-pass-top {
          background: var(--ink);
          color: #fff;
          padding: 18px 22px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .rs-pass-top .rs-mono { font-size: 11px; opacity: 0.75; }
        .rs-pass-body { padding: 22px; }
        .rs-pass-name { font-size: 21px; font-weight: 600; margin: 0 0 4px; }
        .rs-pass-role { font-size: 13px; color: var(--ink-soft); margin: 0 0 18px; }
        .rs-pass-meta {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          padding-top: 16px;
          border-top: 1px dashed var(--line);
        }
        .rs-pass-meta div .rs-mono { font-size: 9.5px; color: var(--ink-soft); display: block; margin-bottom: 4px; }
        .rs-pass-meta div span.val { font-size: 13px; font-weight: 600; }
        .rs-stamp {
          position: absolute;
          top: 18px;
          right: -34px;
          background: var(--sage);
          color: #fff;
          font-size: 10px;
          font-weight: 700;
          padding: 4px 40px;
          transform: rotate(38deg);
          letter-spacing: 0.08em;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
        }
        .rs-perf { height: 0; border-top: 2px dashed var(--line); position: relative; margin: 0 22px; }
        .rs-perf::before, .rs-perf::after {
          content: "";
          position: absolute;
          top: -9px;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--paper);
          border: 1px solid var(--line);
        }
        .rs-perf::before { left: -31px; }
        .rs-perf::after { right: -31px; }

        .rs-gallery-wrap { max-width: 1080px; margin: 40px auto 0; padding: 0 24px; }
        .rs-gallery-head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; flex-wrap: wrap; gap: 10px; }
        .rs-gallery-title { font-size: 24px; font-weight: 600; margin: 0; }
        .rs-gallery-note { font-size: 13px; color: var(--ink-soft); display: flex; align-items: center; gap: 6px; }

        .rs-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 18px; }

        .rs-card {
          background: var(--paper-raised);
          border-radius: 12px;
          border: 1.5px solid var(--line);
          cursor: pointer;
          overflow: hidden;
          position: relative;
          transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
        }
        .rs-card:hover, .rs-card:focus-visible {
          transform: translateY(-3px);
          box-shadow: 0 16px 30px -18px rgba(20,32,51,0.35);
          border-color: var(--ink);
          outline: none;
        }
        .rs-card.selected { border-color: var(--brass-deep); box-shadow: 0 0 0 3px rgba(169,121,60,0.18); }
        .rs-card-stub { height: 54px; display: flex; align-items: center; justify-content: space-between; padding: 0 14px; }
        .rs-card-stub .rs-mono { font-size: 9.5px; color: rgba(255,255,255,0.85); }
        .rs-card-body { padding: 14px 14px 16px; }
        .rs-card-name { font-size: 14.5px; font-weight: 600; margin: 0 0 3px; }
        .rs-card-family { font-size: 11.5px; color: var(--ink-soft); margin: 0 0 10px; }
        .rs-card-lines { display: flex; flex-direction: column; gap: 5px; margin-bottom: 10px; }
        .rs-card-lines span { height: 5px; border-radius: 3px; background: var(--line); display: block; }
        .rs-card-lines span:nth-child(1) { width: 85%; }
        .rs-card-lines span:nth-child(2) { width: 65%; }
        .rs-card-lines span:nth-child(3) { width: 72%; }
        .rs-card-foot { display: flex; align-items: center; justify-content: space-between; font-size: 11px; color: var(--sage); font-weight: 600; }
        .rs-card-check {
          width: 20px; height: 20px;
          border-radius: 50%;
          border: 1.5px solid var(--line);
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s ease;
        }
        .rs-card.selected .rs-card-check { background: var(--brass-deep); border-color: var(--brass-deep); }
        .rs-card.selected .rs-card-check svg { color: #fff; }

        @media (prefers-reduced-motion: reduce) {
          .rs-card, .rs-btn { transition: none; }
        }
      `}</style>

      {/* HERO */}
      <section className="rs-hero">
        <div>
          <div className="rs-eyebrow rs-mono">PLACEMENT CELL - RESUME STUDIO</div>
          <h1 className="rs-headline rs-serif">
            Your resume is your <em>boarding pass</em> into the workforce.
          </h1>
          <p className="rs-sub">
            Build an ATS-safe resume in minutes, tailored to the exact job description
            you're applying to -- skills gaps flagged, keywords matched, and a template
            that still looks genuinely good to a human reader.
          </p>
          <div className="rs-cta-row">
            <button className="rs-btn rs-btn-primary">
              Build my resume <ArrowRight size={16} />
            </button>
            <button className="rs-btn rs-btn-secondary">
              See all templates
            </button>
          </div>
        </div>

        <div className="rs-pass">
          <div className="rs-stamp rs-mono">ATS-SAFE</div>
          <div className="rs-pass-top">
            <span className="rs-mono">RESUME / BOARDING PASS</span>
            <Plane size={16} />
          </div>
          <div className="rs-pass-body">
            <p className="rs-pass-name rs-serif">Ananya Sharma</p>
            <p className="rs-pass-role">Applying for: Software Engineer, Intern</p>
            <div className="rs-pass-meta">
              <div><span className="rs-mono">TEMPLATE</span><span className="val">Banner Navy</span></div>
              <div><span className="rs-mono">ATS SCORE</span><span className="val">94 / 100</span></div>
              <div><span className="rs-mono">GATE</span><span className="val">Ready</span></div>
            </div>
          </div>
          <div className="rs-perf" />
          <div style={{ padding: "14px 22px 20px", display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--ink-soft)" }}>
            <ShieldCheck size={14} color="var(--sage)" />
            Skills matched to job description - 3 gaps flagged with courses
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="rs-gallery-wrap">
        <div className="rs-gallery-head">
          <h2 className="rs-gallery-title rs-serif">Choose a template</h2>
          <span className="rs-gallery-note">
            <Sparkles size={14} color="var(--brass-deep)" />
            Every template here passes real ATS parsing
          </span>
        </div>

        <div className="rs-grid">
          {TEMPLATES.map((t) => {
            const isSelected = selected === t.id;
            return (
              <div
                key={t.id}
                className={`rs-card${isSelected ? " selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-pressed={isSelected}
                onMouseEnter={() => setHovered(t.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setSelected(t.id)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSelected(t.id)}
              >
                <div className="rs-card-stub" style={{ background: t.accent }}>
                  <span className="rs-mono">TMPL-{t.id.slice(0, 4).toUpperCase()}</span>
                  <span className="rs-mono">{hovered === t.id ? "PREVIEW" : "01"}</span>
                </div>
                <div className="rs-card-body">
                  <p className="rs-card-name">{t.name}</p>
                  <p className="rs-card-family">{t.family} layout</p>
                  <div className="rs-card-lines">
                    <span /><span /><span />
                  </div>
                  <div className="rs-card-foot">
                    <span>ATS-safe</span>
                    <span className="rs-card-check">
                      <CheckCircle2 size={13} />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
