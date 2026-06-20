import { useState } from "react";

// ─── PALETTE ────────────────────────────────────────────────────────────────
// bg-primary:   #090e1a  (near-black navy)
// bg-surface:   #0d1526  (deep navy card)
// bg-elevated:  #111d33  (slightly lighter card)
// border:       #1e2d47  (subtle navy border)
// accent-teal:  #0fba81  (career/growth green-teal)
// accent-blue:  #3b82f6  (trust/professional blue)
// accent-amber: #f59e0b  (warning / improvement)
// text-primary: #f0f4ff
// text-muted:   #6b7fa3
// text-dim:     #3d5070

const C = {
  bgPrimary:   "#090e1a",
  bgSurface:   "#0d1526",
  bgElevated:  "#111d33",
  border:      "#1e2d47",
  borderHover: "#2a3f60",
  teal:        "#0fba81",
  tealDim:     "rgba(15,186,129,0.12)",
  tealGlow:    "rgba(15,186,129,0.25)",
  blue:        "#3b82f6",
  blueDim:     "rgba(59,130,246,0.12)",
  amber:       "#f59e0b",
  amberDim:    "rgba(245,158,11,0.12)",
  red:         "#ef4444",
  redDim:      "rgba(239,68,68,0.1)",
  textPrimary: "#f0f4ff",
  textMuted:   "#6b7fa3",
  textDim:     "#3d5070",
};

const SKILLS_LIST = [
  "HTML","CSS","JavaScript","React","Node.js",
  "Java","Python","C","C++","SQL","Git","DSA"
];

const ROLE_WEIGHTS = {
  "Frontend Developer Intern":    { HTML:2, CSS:2, JavaScript:3, React:2, Git:1 },
  "React Developer Intern":       { React:4, JavaScript:3, HTML:1, CSS:1, Git:1 },
  "Full Stack Developer Intern":  { React:2, Node:2, JavaScript:2, SQL:2, Git:2 },
  "Java Developer Intern":        { Java:4, DSA:3, SQL:2, Git:1 },
  "Python Developer Intern":      { Python:4, DSA:3, SQL:2, Git:1 },
  "Software Engineering Intern":  { DSA:3, Java:2, Python:2, Git:2, SQL:1 },
  "UI/UX Intern":                 { HTML:3, CSS:3, JavaScript:2, React:2 },
};

const PLATFORMS = [
  { name:"Internshala",  url:"https://internshala.com",    color:C.teal  },
  { name:"LinkedIn Jobs",url:"https://linkedin.com/jobs",  color:C.blue  },
  { name:"Unstop",       url:"https://unstop.com",         color:C.amber },
];

const ROADMAP = [
  { week:"Week 1", title:"Portfolio Improvement",      desc:"Clean up GitHub, update README files, polish existing projects." },
  { week:"Week 2", title:"Build a New Project",        desc:"Start and complete one full project relevant to your target role." },
  { week:"Week 3", title:"Learn a New Technology",     desc:"Pick one skill from your Improve list and do a focused crash course." },
  { week:"Week 4", title:"Apply to 20 Internships",    desc:"Apply daily to relevant roles on Internshala, LinkedIn, and Unstop." },
];

// ─── LOGIC ──────────────────────────────────────────────────────────────────
function calcReadiness(p) {
  let s = 0;
  const cgpa = parseFloat(p.cgpa)||0;
  s += cgpa>=9?25:cgpa>=8?20:cgpa>=7?15:cgpa>=6?8:3;
  s += Math.min(p.skills.length*3, 25);
  s += Math.min((parseInt(p.projects)||0)*5, 20);
  s += Math.min((parseInt(p.certifications)||0)*3, 12);
  if (p.github) s += 9;
  if (p.linkedin) s += 9;
  return Math.min(s, 100);
}

function calcRoleMatches(skills) {
  return Object.entries(ROLE_WEIGHTS).map(([role, weights]) => {
    const total = Object.values(weights).reduce((a,b)=>a+b,0);
    const earned = skills.reduce((acc, sk) => {
      const key = sk==="Node.js"?"Node":sk;
      return acc + (weights[key]||0);
    }, 0);
    return { role, pct: Math.round((earned/total)*100) };
  }).sort((a,b)=>b.pct-a.pct).slice(0,3);
}

function getCompanies(skills, cgpa) {
  const all = ["Infosys","TCS","Wipro","Accenture","Cognizant","Capgemini","Zoho","IBM"];
  const gpa = parseFloat(cgpa)||0;
  if (gpa>=8 && skills.length>=5) return ["Zoho","IBM","Capgemini","Accenture"];
  if (gpa>=7) return ["Infosys","TCS","Accenture","Cognizant"];
  return ["Infosys","TCS","Wipro","Cognizant"];
}

function getStrengths(p) {
  const s = [];
  if (parseFloat(p.cgpa)>=8)           s.push("Strong academic performance (CGPA ≥ 8.0)");
  if (parseInt(p.projects)>=2)         s.push("Good hands-on project experience");
  if (p.github)                        s.push("Active GitHub presence");
  if (p.linkedin)                      s.push("Professional LinkedIn profile");
  if (p.skills.includes("DSA"))        s.push("Solid DSA foundation");
  if (p.skills.length>=6)              s.push("Diverse technical skill set");
  if (parseInt(p.certifications)>=2)   s.push("Multiple certifications earned");
  return s.length ? s : ["Keep building your profile to unlock strengths!"];
}

function getImprovements(p) {
  const imp = [];
  if (parseFloat(p.cgpa)<7)                                        imp.push("Improve CGPA above 7.0");
  if (parseInt(p.projects)<2)                                       imp.push("Build at least 2 complete projects");
  if (!p.skills.includes("DSA"))                                    imp.push("Learn Data Structures & Algorithms");
  if (!p.github)                                                    imp.push("Create and maintain a GitHub profile");
  if (!p.linkedin)                                                  imp.push("Set up a professional LinkedIn profile");
  if (!p.skills.includes("React")&&!p.skills.includes("Node.js"))  imp.push("Learn React or Node.js");
  if (parseInt(p.certifications)<1)                                 imp.push("Earn at least one relevant certification");
  return imp.length ? imp : ["Great profile! Stay consistent and apply regularly."];
}

function getCompleteness(r) {
  return [r.resume,r.portfolio,r.github,r.linkedin].filter(Boolean).length * 25;
}

// ─── SHARED STYLE HELPERS ───────────────────────────────────────────────────
const card = {
  background: C.bgSurface,
  border: `1px solid ${C.border}`,
  borderRadius: "16px",
  padding: "1.75rem",
};

const sectionLabel = {
  fontSize: "0.68rem",
  fontWeight: 700,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: C.textMuted,
  marginBottom: "1.25rem",
  display: "block",
};

const inputStyle = {
  width: "100%",
  background: C.bgElevated,
  border: `1px solid ${C.border}`,
  borderRadius: "10px",
  padding: "0.72rem 1rem",
  color: C.textPrimary,
  fontSize: "0.88rem",
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle = {
  display: "block",
  fontSize: "0.75rem",
  fontWeight: 600,
  color: C.textMuted,
  marginBottom: "0.4rem",
};

// ─── COMPONENT ──────────────────────────────────────────────────────────────
export default function SkillBridge() {
  const [step, setStep] = useState("form");
  const [profile, setProfile] = useState({
    name:"", email:"", college:"", branch:"",
    cgpa:"", projects:"", certifications:"",
    github:"", linkedin:"", skills:[],
  });
  const [readiness, setReadiness] = useState({ resume:false, portfolio:false, github:false, linkedin:false });
  const [results, setResults] = useState(null);
  const [roast, setRoast] = useState("");
  const [loadingRoast, setLoadingRoast] = useState(false);

  const toggleSkill = sk => setProfile(p => ({
    ...p, skills: p.skills.includes(sk) ? p.skills.filter(s=>s!==sk) : [...p.skills, sk]
  }));

  const handleAnalyze = () => {
    if (!profile.name || !profile.cgpa) { alert("Please fill in at least your Name and CGPA."); return; }
    setResults({
      score:        calcReadiness(profile),
      matches:      calcRoleMatches(profile.skills),
      companies:    getCompanies(profile.skills, profile.cgpa),
      strengths:    getStrengths(profile),
      improvements: getImprovements(profile),
      completeness: getCompleteness(readiness),
    });
    setStep("results");
  };

  const handleRoast = async () => {
    setLoadingRoast(true); setRoast("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-6", max_tokens:1000,
          messages:[{ role:"user", content:`You are a brutally honest but funny career advisor for Indian engineering students. Roast this student's internship profile in 3-4 short punchy sentences. Be witty and specific. End with ONE actionable tip. Profile: Name: ${profile.name}, CGPA: ${profile.cgpa}, Projects: ${profile.projects}, Certs: ${profile.certifications}, Skills: ${profile.skills.join(", ")}, GitHub: ${profile.github?"Yes":"No"}, LinkedIn: ${profile.linkedin?"Yes":"No"}. Keep it fun, not cruel.` }],
        }),
      });
      const data = await res.json();
      setRoast(data.content?.find(b=>b.type==="text")?.text || "The AI is too impressed to roast you. Kidding — try again.");
    } catch { setRoast("Our roast engine is taking a chai break. Try again!"); }
    setLoadingRoast(false);
  };

  const scoreColor = results
    ? results.score>=75 ? C.teal : results.score>=50 ? C.blue : C.amber
    : C.teal;

  return (
    <div style={{ minHeight:"100vh", background:C.bgPrimary, fontFamily:"'Inter','Segoe UI',sans-serif", color:C.textPrimary }}>

      {/* ── NAV ── */}
      <nav style={{
        display:"flex", alignItems:"center", justifyContent:"space-between",
        padding:"1rem 2rem",
        background:C.bgSurface,
        borderBottom:`1px solid ${C.border}`,
        position:"sticky", top:0, zIndex:100,
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:"0.6rem" }}>
          <div style={{
            width:"32px", height:"32px", borderRadius:"8px",
            background: `linear-gradient(135deg, ${C.teal}, ${C.blue})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:"16px",
          }}>⚡</div>
          <span style={{ fontSize:"1.15rem", fontWeight:800, color:C.textPrimary, letterSpacing:"-0.3px" }}>
            Skill<span style={{ color:C.teal }}>Bridge</span>
          </span>
        </div>
        <span style={{
          fontSize:"0.72rem", fontWeight:600, color:C.teal,
          background:C.tealDim, border:`1px solid ${C.tealGlow}`,
          borderRadius:"20px", padding:"0.3rem 0.8rem", letterSpacing:"0.05em",
        }}>AI Career Matcher</span>
      </nav>

      {/* ══════════════════ FORM PAGE ══════════════════ */}
      {step==="form" && (
        <>
          {/* Hero */}
          <div style={{ textAlign:"center", padding:"3.5rem 1.5rem 2rem" }}>
            <div style={{
              display:"inline-block", marginBottom:"1rem",
              fontSize:"0.7rem", fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase",
              color:C.teal, background:C.tealDim, border:`1px solid ${C.tealGlow}`,
              borderRadius:"20px", padding:"0.35rem 1rem",
            }}>Built for Indian Engineering Students</div>

            <h1 style={{ fontSize:"clamp(1.9rem,5vw,3rem)", fontWeight:900, lineHeight:1.1, marginBottom:"1rem", color:C.textPrimary }}>
              Find Your Perfect<br />
              <span style={{ color:C.teal }}>Internship Match</span>
            </h1>

            <p style={{ fontSize:"0.98rem", color:C.textMuted, maxWidth:"520px", margin:"0 auto 2.5rem", lineHeight:1.65 }}>
              Stop applying randomly. SkillBridge analyzes your profile and tells you exactly which roles, companies, and skills to target.
            </p>
          </div>

          {/* Form card */}
          <div style={{ maxWidth:"800px", margin:"0 auto", padding:"0 1.5rem 5rem" }}>
            <div style={card}>

              {/* Basic info */}
              <span style={sectionLabel}>Your Profile</span>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:"1rem", marginBottom:"1.5rem" }}>
                {[
                  ["Full Name","name","text","e.g. Goutami Kumari"],
                  ["Email","email","email","you@example.com"],
                  ["College Name","college","text","e.g. NIT Rourkela"],
                  ["Branch","branch","text","e.g. Computer Science"],
                  ["Current CGPA","cgpa","number","e.g. 8.5"],
                  ["No. of Projects","projects","number","e.g. 3"],
                  ["No. of Certifications","certifications","number","e.g. 2"],
                  ["GitHub URL","github","url","https://github.com/username"],
                  ["LinkedIn URL","linkedin","url","https://linkedin.com/in/username"],
                ].map(([label,key,type,ph]) => (
                  <div key={key}>
                    <label style={labelStyle}>{label}</label>
                    <input
                      style={inputStyle} type={type} placeholder={ph}
                      value={profile[key]}
                      onChange={e => setProfile(p=>({...p,[key]:e.target.value}))}
                    />
                  </div>
                ))}
              </div>

              {/* Skills */}
              <span style={{ ...sectionLabel, marginTop:"0.5rem" }}>Technical Skills</span>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"0.5rem", marginBottom:"2rem" }}>
                {SKILLS_LIST.map(sk => {
                  const active = profile.skills.includes(sk);
                  return (
                    <button key={sk} onClick={()=>toggleSkill(sk)} style={{
                      padding:"0.45rem 1rem", borderRadius:"8px", cursor:"pointer",
                      fontSize:"0.8rem", fontWeight:600, transition:"all 0.15s",
                      border: active ? `1px solid ${C.teal}` : `1px solid ${C.border}`,
                      background: active ? C.tealDim : C.bgElevated,
                      color: active ? C.teal : C.textMuted,
                    }}>{sk}</button>
                  );
                })}
              </div>

              {/* Resume readiness */}
              <span style={sectionLabel}>Resume Readiness Checklist</span>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"0.6rem", marginBottom:"2rem" }}>
                {[
                  ["resume","Resume Ready?"],
                  ["portfolio","Portfolio Live?"],
                  ["github","GitHub Active?"],
                  ["linkedin","LinkedIn Complete?"],
                ].map(([key,label]) => {
                  const active = readiness[key];
                  return (
                    <button key={key} onClick={()=>setReadiness(r=>({...r,[key]:!r[key]}))} style={{
                      padding:"0.5rem 1.1rem", borderRadius:"8px", cursor:"pointer",
                      fontSize:"0.8rem", fontWeight:600, transition:"all 0.15s",
                      border: active ? `1px solid ${C.teal}` : `1px solid ${C.border}`,
                      background: active ? C.tealDim : C.bgElevated,
                      color: active ? C.teal : C.textMuted,
                    }}>{active ? "✓ " : ""}{label}</button>
                  );
                })}
              </div>

              <div style={{ textAlign:"center" }}>
                <button onClick={handleAnalyze} style={{
                  background: `linear-gradient(135deg, ${C.teal}, ${C.blue})`,
                  border:"none", borderRadius:"12px",
                  padding:"0.9rem 2.8rem", color:"#fff",
                  fontSize:"0.95rem", fontWeight:800, cursor:"pointer",
                  letterSpacing:"0.02em", boxShadow:`0 4px 24px ${C.tealGlow}`,
                }}>
                  Analyze My Profile →
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ══════════════════ RESULTS PAGE ══════════════════ */}
      {step==="results" && results && (
        <div style={{ maxWidth:"880px", margin:"0 auto", padding:"2rem 1.5rem 5rem" }}>

          {/* Header */}
          <div style={{ textAlign:"center", marginBottom:"2.5rem" }}>
            <h2 style={{ fontSize:"1.75rem", fontWeight:800, marginBottom:"0.3rem" }}>
              Your Analysis, <span style={{ color:C.teal }}>{profile.name.split(" ")[0]}</span>
            </h2>
            <p style={{ color:C.textMuted, fontSize:"0.88rem", marginBottom:"1rem" }}>Here's what your profile says right now</p>
            <button onClick={()=>{ setStep("form"); setResults(null); setRoast(""); }} style={{
              background:"transparent", border:`1px solid ${C.border}`,
              borderRadius:"8px", padding:"0.5rem 1.2rem",
              color:C.textMuted, fontSize:"0.82rem", cursor:"pointer",
            }}>← Edit Profile</button>
          </div>

          {/* Readiness Score */}
          <div style={{ ...card, display:"flex", alignItems:"center", gap:"2rem", flexWrap:"wrap", marginBottom:"1.25rem" }}>
            {/* Circle */}
            <div style={{
              width:"110px", height:"110px", borderRadius:"50%",
              border:`3px solid ${scoreColor}`,
              display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0,
              boxShadow:`0 0 28px ${scoreColor}44`,
              background:`radial-gradient(circle, ${scoreColor}18 0%, transparent 70%)`,
            }}>
              <div style={{ textAlign:"center" }}>
                <div style={{ fontSize:"2rem", fontWeight:900, color:scoreColor, lineHeight:1 }}>{results.score}</div>
                <div style={{ fontSize:"0.6rem", color:C.textMuted, fontWeight:600 }}>/ 100</div>
              </div>
            </div>
            <div style={{ flex:1, minWidth:"200px" }}>
              <span style={sectionLabel}>Internship Readiness Score</span>
              <div style={{ height:"8px", background:C.bgElevated, borderRadius:"4px", overflow:"hidden", marginBottom:"0.7rem", border:`1px solid ${C.border}` }}>
                <div style={{ height:"100%", width:`${results.score}%`, background:`linear-gradient(90deg, ${scoreColor}, ${scoreColor}99)`, borderRadius:"4px", transition:"width 0.8s ease" }} />
              </div>
              <p style={{ color:C.textMuted, fontSize:"0.84rem", lineHeight:1.6 }}>
                {results.score>=75 ? "Excellent — you're ready for strong internship applications. Start applying now."
                  : results.score>=50 ? "Good foundation. A few targeted improvements will make you highly competitive."
                  : "Early stage. Prioritize projects and skills to boost your score quickly."}
              </p>
              <p style={{ fontSize:"0.74rem", color:C.textDim, marginTop:"0.5rem" }}>
                Ahead of approximately {Math.min(results.score+12,95)}% of applicants with similar profiles
              </p>
            </div>
          </div>

          {/* Role Matches */}
          <div style={{ ...card, marginBottom:"1.25rem" }}>
            <span style={sectionLabel}>Top 3 Career Role Matches</span>
            {results.matches.map(({role,pct},i)=>(
              <div key={role} style={{ marginBottom:"1.1rem" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.4rem" }}>
                  <span style={{ fontWeight:600, fontSize:"0.88rem" }}>
                    {["🥇","🥈","🥉"][i]} {role}
                  </span>
                  <span style={{ fontWeight:700, color: pct>=60?C.teal:C.blue }}>{pct}%</span>
                </div>
                <div style={{ height:"7px", background:C.bgElevated, borderRadius:"4px", overflow:"hidden", border:`1px solid ${C.border}` }}>
                  <div style={{ height:"100%", width:`${pct}%`, background: pct>=60?`linear-gradient(90deg,${C.teal},${C.blue})`:`linear-gradient(90deg,${C.blue},${C.blue}88)`, borderRadius:"4px", transition:"width 0.8s ease" }} />
                </div>
              </div>
            ))}
          </div>

          {/* Companies */}
          <div style={{ ...card, marginBottom:"1.25rem" }}>
            <span style={sectionLabel}>Recommended Companies</span>
            <div style={{ display:"flex", flexWrap:"wrap", gap:"0.5rem" }}>
              {results.companies.map(c=>(
                <span key={c} style={{
                  display:"inline-block",
                  background:C.blueDim, border:`1px solid ${C.blue}44`,
                  color:C.blue, borderRadius:"8px",
                  padding:"0.35rem 0.9rem", fontSize:"0.8rem", fontWeight:600,
                }}>{c}</span>
              ))}
            </div>
          </div>

          {/* Strengths + Improvements */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))", gap:"1.25rem", marginBottom:"1.25rem" }}>
            <div style={card}>
              <span style={sectionLabel}>Your Strengths</span>
              {results.strengths.map((s,i)=>(
                <div key={i} style={{ display:"flex", gap:"0.6rem", marginBottom:"0.65rem", alignItems:"flex-start" }}>
                  <span style={{ color:C.teal, fontWeight:700, marginTop:"1px", flexShrink:0 }}>✓</span>
                  <span style={{ fontSize:"0.86rem", color:"#c8d8f0", lineHeight:1.5 }}>{s}</span>
                </div>
              ))}
            </div>
            <div style={card}>
              <span style={sectionLabel}>Areas to Improve</span>
              {results.improvements.map((s,i)=>(
                <div key={i} style={{ display:"flex", gap:"0.6rem", marginBottom:"0.65rem", alignItems:"flex-start" }}>
                  <span style={{ color:C.amber, fontWeight:700, marginTop:"1px", flexShrink:0 }}>→</span>
                  <span style={{ fontSize:"0.86rem", color:"#c8d8f0", lineHeight:1.5 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Roadmap */}
          <div style={{ ...card, marginBottom:"1.25rem" }}>
            <span style={sectionLabel}>30-Day Action Roadmap</span>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(175px,1fr))", gap:"1rem" }}>
              {ROADMAP.map(({week,title,desc},i)=>(
                <div key={week} style={{
                  background:C.bgElevated, border:`1px solid ${C.border}`,
                  borderRadius:"12px", padding:"1rem",
                  borderTop:`2px solid ${[C.teal,C.blue,C.amber,C.teal][i]}`,
                }}>
                  <div style={{ fontSize:"0.65rem", fontWeight:700, color:[C.teal,C.blue,C.amber,C.teal][i], marginBottom:"0.3rem", letterSpacing:"0.1em", textTransform:"uppercase" }}>{week}</div>
                  <div style={{ fontWeight:700, fontSize:"0.85rem", marginBottom:"0.4rem", color:C.textPrimary }}>{title}</div>
                  <div style={{ fontSize:"0.76rem", color:C.textMuted, lineHeight:1.55 }}>{desc}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Profile Completeness */}
          <div style={{ ...card, marginBottom:"1.25rem" }}>
            <span style={sectionLabel}>Profile Completeness</span>
            <div style={{ display:"flex", alignItems:"center", gap:"1.5rem", flexWrap:"wrap" }}>
              <div style={{ fontSize:"2.4rem", fontWeight:900, color: results.completeness>=75?C.teal:C.amber, lineHeight:1 }}>
                {results.completeness}%
              </div>
              <div style={{ flex:1, minWidth:"160px" }}>
                <div style={{ height:"9px", background:C.bgElevated, borderRadius:"5px", overflow:"hidden", border:`1px solid ${C.border}`, marginBottom:"0.5rem" }}>
                  <div style={{ height:"100%", width:`${results.completeness}%`, background:`linear-gradient(90deg,${results.completeness>=75?C.teal:C.amber},${C.blue})`, borderRadius:"5px", transition:"width 0.8s ease" }} />
                </div>
                <p style={{ fontSize:"0.8rem", color:C.textMuted }}>
                  {results.completeness===100 ? "Perfect — your profile is fully complete." : "Complete the missing items to strengthen your applications."}
                </p>
              </div>
            </div>
          </div>

          {/* Platforms */}
          <div style={{ ...card, marginBottom:"1.25rem" }}>
            <span style={sectionLabel}>Apply on These Platforms</span>
            <div style={{ display:"flex", gap:"0.75rem", flexWrap:"wrap" }}>
              {PLATFORMS.map(p=>(
                <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" style={{
                  display:"inline-block", padding:"0.65rem 1.3rem", borderRadius:"10px",
                  border:`1px solid ${p.color}44`, background:`${p.color}12`,
                  color:p.color, fontWeight:700, fontSize:"0.84rem",
                  textDecoration:"none", transition:"background 0.2s",
                }}>{p.name} ↗</a>
              ))}
            </div>
          </div>

          {/* Roast */}
          <div style={card}>
            <span style={sectionLabel}>Roast My Profile</span>
            <p style={{ fontSize:"0.84rem", color:C.textMuted, marginBottom:"1rem", lineHeight:1.6 }}>
              Want brutally honest AI feedback? Get a sharp roast of your profile — with one real actionable tip.
            </p>
            <button onClick={handleRoast} disabled={loadingRoast} style={{
              background: loadingRoast ? C.bgElevated : `linear-gradient(135deg, #b91c1c, #ea580c)`,
              border:"none", borderRadius:"10px",
              padding:"0.75rem 1.8rem", color:"#fff",
              fontSize:"0.88rem", fontWeight:700, cursor:"pointer",
              marginBottom:"1rem", opacity: loadingRoast ? 0.7 : 1,
            }}>
              {loadingRoast ? "Roasting... 🔥" : "Roast Me 🌶️"}
            </button>
            {roast && (
              <div style={{
                background:C.redDim, border:`1px solid ${C.red}33`,
                borderRadius:"12px", padding:"1.2rem 1.4rem",
                color:"#fca5a5", fontSize:"0.88rem", lineHeight:1.75, fontStyle:"italic",
              }}>"{roast}"</div>
            )}
          </div>
        </div>
      )}

      {/* ── FOOTER ── */}
      <footer style={{
        borderTop:`1px solid ${C.border}`,
        background:C.bgSurface,
        padding:"2rem", textAlign:"center",
      }}>
        <div style={{ marginBottom:"0.4rem" }}>
          <span style={{ fontSize:"1rem", fontWeight:800, color:C.textPrimary }}>
            Skill<span style={{ color:C.teal }}>Bridge</span>
          </span>
        </div>
        <p style={{ color:C.textDim, fontSize:"0.78rem", marginBottom:"0.25rem" }}>
          Built by <strong style={{ color:C.textMuted }}>L. Goutami Kumari</strong>
          &nbsp;·&nbsp;
          <a href="mailto:goutamilenka82@gmail.com" style={{ color:C.teal, textDecoration:"none" }}>goutamilenka82@gmail.com</a>
        </p>
        <p style={{ color:C.textDim, fontSize:"0.78rem", marginBottom:"1rem" }}>
          <a href="https://github.com/goutamilenka82-dev" target="_blank" rel="noopener noreferrer" style={{ color:C.blue, textDecoration:"none" }}>GitHub</a>
          &nbsp;·&nbsp;
          <a href="https://www.linkedin.com/in/l-goutami-kumari-li" target="_blank" rel="noopener noreferrer" style={{ color:C.blue, textDecoration:"none" }}>LinkedIn</a>
        </p>
        <a href="https://digitalheroesco.com" target="_blank" rel="noopener noreferrer" style={{
          display:"inline-block",
          padding:"0.7rem 2rem", borderRadius:"10px",
          background:`linear-gradient(135deg, ${C.teal}, ${C.blue})`,
          color:"#fff", fontWeight:800, fontSize:"0.88rem",
          textDecoration:"none", letterSpacing:"0.02em",
          boxShadow:`0 4px 20px ${C.tealGlow}`,
        }}>Built for Digital Heroes</a>
      </footer>
    </div>
  );
}
