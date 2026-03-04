import { useState, useEffect, useRef } from "react";

const WEATHER_DATA = {
  "New York":{ temp:22,feels:20,condition:"Cloudy",humidity:65,wind:14,uv:4,pressure:1012,visibility:10,aqi:42,sunrise:"6:12 AM",sunset:"7:48 PM",rain:30 },
  "London":  { temp:14,feels:11,condition:"Rainy",humidity:82,wind:22,uv:2,pressure:998,visibility:6,aqi:55,sunrise:"6:45 AM",sunset:"6:30 PM",rain:85 },
  "Dubai":   { temp:38,feels:42,condition:"Sunny",humidity:40,wind:8,uv:10,pressure:1008,visibility:15,aqi:28,sunrise:"6:00 AM",sunset:"6:50 PM",rain:0 },
  "Tokyo":   { temp:18,feels:16,condition:"Partly Cloudy",humidity:70,wind:12,uv:5,pressure:1015,visibility:12,aqi:35,sunrise:"5:50 AM",sunset:"6:20 PM",rain:20 },
  "Sydney":  { temp:25,feels:24,condition:"Sunny",humidity:55,wind:18,uv:8,pressure:1018,visibility:20,aqi:18,sunrise:"6:30 AM",sunset:"7:10 PM",rain:5 },
  "Paris":   { temp:16,feels:14,condition:"Cloudy",humidity:72,wind:16,uv:3,pressure:1005,visibility:9,aqi:48,sunrise:"7:00 AM",sunset:"7:00 PM",rain:40 },
};

const HOURLY = [
  {time:"Now",icon:"🌤️",temp:22},{time:"1 PM",icon:"⛅",temp:23},{time:"2 PM",icon:"🌥️",temp:24},
  {time:"3 PM",icon:"🌦️",temp:22},{time:"4 PM",icon:"🌧️",temp:20},{time:"5 PM",icon:"🌧️",temp:19},
  {time:"6 PM",icon:"🌦️",temp:18},{time:"7 PM",icon:"🌙",temp:17},{time:"8 PM",icon:"🌙",temp:16},
  {time:"9 PM",icon:"🌙",temp:15},
];

const WEEKLY = [
  {day:"Today",icon:"⛅",min:18,max:26,rain:30},{day:"Tue",icon:"🌧️",min:15,max:20,rain:80},
  {day:"Wed",icon:"⛈️",min:13,max:18,rain:90},{day:"Thu",icon:"🌤️",min:16,max:24,rain:15},
  {day:"Fri",icon:"☀️",min:19,max:28,rain:5},{day:"Sat",icon:"☀️",min:20,max:29,rain:0},
  {day:"Sun",icon:"🌤️",min:18,max:25,rain:20},
];

const ALERTS = [
  {type:"Storm Alert",msg:"Thunderstorms expected between 3–7 PM. Stay indoors.",icon:"⛈️",color:"#ef4444",level:"High"},
  {type:"Heavy Rain Alert",msg:"Rainfall up to 40mm expected tonight. Risk of flooding.",icon:"🌧️",color:"#f97316",level:"Medium"},
  {type:"Heat Warning",msg:"Temperatures may reach 38°C tomorrow. Stay hydrated.",icon:"🌡️",color:"#eab308",level:"Low"},
];

const POPULAR = ["New York","London","Dubai","Tokyo","Sydney","Paris"];

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&display=swap');
  * { font-family:'Poppins',sans-serif!important; box-sizing:border-box; }
  ::-webkit-scrollbar { display:none; }
  @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn { from{opacity:0} to{opacity:1} }
  @keyframes floatIcon { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
  @keyframes ripple { 0%{transform:scale(0.8);opacity:1} 100%{transform:scale(2.4);opacity:0} }
  @keyframes slideUp { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
  @keyframes splashPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.1)} }
  @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
  @keyframes loadBar { from{width:0} to{width:100%} }
  @keyframes twinkle { 0%,100%{opacity:0.15;transform:scale(1)} 50%{opacity:0.9;transform:scale(1.4)} }
  @keyframes spin360 { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes windLine { 0%{left:-40px;opacity:0} 20%{opacity:1} 80%{opacity:1} 100%{left:52px;opacity:0} }
  .tab-enter { animation: slideUp 0.35s cubic-bezier(.4,0,.2,1) both; }
`;

/* ── Animated Weather Icon ─────────────────────────── */
function WeatherIcon({ condition, size = 90 }) {
  const c = (condition || "").toLowerCase();
  if (c.includes("sun") || c.includes("clear")) {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <g transform="translate(50,50)" style={{animation:"spin360 12s linear infinite",transformOrigin:"0 0"}}>
          {[0,45,90,135,180,225,270,315].map(a => (
            <line key={a} x1="0" y1="-26" x2="0" y2="-34" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${a})`}/>
          ))}
        </g>
        <circle cx="50" cy="50" fill="#fbbf24">
          <animate attributeName="r" values="18;21;18" dur="2s" repeatCount="indefinite"/>
        </circle>
        <circle cx="50" cy="50" r="14" fill="#fde68a"/>
      </svg>
    );
  }
  if (c.includes("storm")) {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <ellipse cx="50" cy="36" rx="26" ry="17" fill="#475569"/>
        <ellipse cx="30" cy="43" rx="20" ry="14" fill="#64748b"/>
        <ellipse cx="66" cy="44" rx="18" ry="13" fill="#4b5563"/>
        <polyline points="54,48 46,62 53,62 45,78" fill="none" stroke="#fbbf24" strokeWidth="4"
          strokeLinecap="round" strokeLinejoin="round"
          style={{animation:"twinkle 1.5s ease-in-out infinite"}}/>
      </svg>
    );
  }
  if (c.includes("rain")) {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <ellipse cx="50" cy="38" rx="24" ry="16" fill="#94a3b8"/>
        <ellipse cx="32" cy="44" rx="18" ry="13" fill="#cbd5e1"/>
        <ellipse cx="64" cy="46" rx="16" ry="12" fill="#b0bec5"/>
        {[[38,58,0],[50,60,0.3],[62,58,0.6],[44,68,0.15],[56,70,0.45]].map(([x,y,d],i) => (
          <line key={i} x1={x} y1={y} x2={x-4} y2={y+10} stroke="#60a5fa" strokeWidth="2.5"
            strokeLinecap="round" style={{animation:`fadeIn 1.2s ${d}s ease-in infinite`}}/>
        ))}
      </svg>
    );
  }
  if (c.includes("partly")) {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <g transform="translate(36,36)" style={{animation:"spin360 10s linear infinite",transformOrigin:"0 0"}}>
          {[0,60,120,180,240,300].map(a => (
            <line key={a} x1="0" y1="-18" x2="0" y2="-24" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a})`}/>
          ))}
        </g>
        <circle cx="36" cy="36" r="13" fill="#fbbf24"/>
        <ellipse cx="58" cy="56" rx="22" ry="14" fill="#94a3b8"/>
        <ellipse cx="42" cy="60" rx="18" ry="13" fill="#cbd5e1"/>
        <ellipse cx="68" cy="60" rx="14" ry="11" fill="#b0bec5"/>
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <ellipse cx="48" cy="46" rx="26" ry="18" fill="#94a3b8" style={{animation:"floatIcon 4s ease-in-out infinite"}}/>
      <ellipse cx="30" cy="54" rx="20" ry="14" fill="#cbd5e1" style={{animation:"floatIcon 4s 0.5s ease-in-out infinite"}}/>
      <ellipse cx="66" cy="54" rx="18" ry="13" fill="#b0bec5" style={{animation:"floatIcon 4s 1s ease-in-out infinite"}}/>
    </svg>
  );
}

/* ── Particles ─────────────────────────────────────── */
function Particles() {
  const stars = useRef(
    Array.from({length:55}, (_,i) => ({
      id:i, x:Math.random()*100, y:Math.random()*100,
      size:Math.random()*2+0.5, dur:Math.random()*4+2, delay:Math.random()*5,
    }))
  ).current;
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none"}}>
      {stars.map(s => (
        <div key={s.id} style={{
          position:"absolute", left:`${s.x}%`, top:`${s.y}%`,
          width:s.size, height:s.size, borderRadius:"50%",
          background:"rgba(255,255,255,0.7)",
          animation:`twinkle ${s.dur}s ${s.delay}s ease-in-out infinite`,
        }}/>
      ))}
    </div>
  );
}

/* ── Glass Card ────────────────────────────────────── */
function GlassCard({ children, style = {}, onClick }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
      style={{
        background:"rgba(255,255,255,0.07)", backdropFilter:"blur(16px)",
        border:"1px solid rgba(255,255,255,0.13)", borderRadius:20, padding:16,
        boxShadow: hover ? "0 8px 32px rgba(0,0,0,0.4)" : "0 4px 16px rgba(0,0,0,0.25)",
        transform: hover ? "scale(1.025)" : "scale(1)",
        transition:"all 0.25s cubic-bezier(.4,0,.2,1)",
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ── Animated Counter ──────────────────────────────── */
function AnimCounter({ target, suffix = "" }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    setVal(0);
    let s = 0;
    const step = Math.ceil(target / 40);
    const t = setInterval(() => {
      s += step;
      if (s >= target) { setVal(target); clearInterval(t); }
      else setVal(s);
    }, 30);
    return () => clearInterval(t);
  }, [target]);
  return <span>{val}{suffix}</span>;
}

/* ── Gauge ─────────────────────────────────────────── */
function Gauge({ value, max, color, size = 80 }) {
  const [a, setA] = useState(0);
  useEffect(() => { const t = setTimeout(() => setA(value), 100); return () => clearTimeout(t); }, [value]);
  const r = 28, cx = size/2, cy = size/2, circ = 2*Math.PI*r;
  const dash = (a/max)*circ*0.75, offset = circ*0.125;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="7"
        strokeDasharray={`${circ*0.75} ${circ*0.25}`} strokeDashoffset={-offset}
        strokeLinecap="round" transform={`rotate(135 ${cx} ${cy})`}/>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="7"
        strokeDasharray={`${dash} ${circ-dash}`} strokeDashoffset={-offset}
        strokeLinecap="round" transform={`rotate(135 ${cx} ${cy})`}
        style={{transition:"stroke-dasharray 1.2s cubic-bezier(.4,0,.2,1)"}}/>
    </svg>
  );
}

/* ── Rain Drop ─────────────────────────────────────── */
function RainDrop({ value }) {
  const [fill, setFill] = useState(0);
  useEffect(() => { const t = setTimeout(() => setFill(value), 150); return () => clearTimeout(t); }, [value]);
  return (
    <svg width="36" height="44" viewBox="0 0 36 44">
      <defs><clipPath id="dc"><path d="M18 2C18 2 4 20 4 28C4 36.8 10.3 42 18 42C25.7 42 32 36.8 32 28C32 20 18 2 18 2Z"/></clipPath></defs>
      <path d="M18 2C18 2 4 20 4 28C4 36.8 10.3 42 18 42C25.7 42 32 36.8 32 28C32 20 18 2 18 2Z"
        fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5"/>
      <rect x="0" y={42-(fill/100)*40} width="36" height="40"
        fill="rgba(96,165,250,0.7)" clipPath="url(#dc)"
        style={{transition:"y 1.4s cubic-bezier(.4,0,.2,1)"}}/>
    </svg>
  );
}

/* ── Wind Anim ─────────────────────────────────────── */
function WindAnim() {
  return (
    <div style={{position:"relative",width:40,height:40,overflow:"hidden"}}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          position:"absolute", top:8+i*10, left:-30, height:2.5, borderRadius:2,
          background:`rgba(255,255,255,${0.8-i*0.2})`,
          animation:`windLine ${1.2-i*0.2}s linear ${i*0.15}s infinite`,
          width:`${30+i*6}px`,
        }}/>
      ))}
    </div>
  );
}

/* ── Temp Graph ────────────────────────────────────── */
function TempGraph({ data }) {
  const [p, setP] = useState(0);
  useEffect(() => { const t = setTimeout(() => setP(1), 200); return () => clearTimeout(t); }, []);
  const temps = data.map(d => d.temp);
  const mn = Math.min(...temps), mx = Math.max(...temps), rng = mx - mn || 1;
  const W = 340, H = 80, pad = 20;
  const pts = temps.map((t, i) => [
    pad + (i/(temps.length-1))*(W-pad*2),
    H - pad - ((t-mn)/rng)*(H-pad*2),
  ]);
  const path = "M " + pts.map(pt => pt.join(",")).join(" L ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{width:"100%",height:80}}>
      <defs>
        <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.4"/>
          <stop offset="100%" stopColor="#60a5fa" stopOpacity="0"/>
        </linearGradient>
      </defs>
      <path d={path + ` L ${pts[pts.length-1][0]},${H} L ${pad},${H} Z`} fill="url(#tg)"/>
      <path d={path} fill="none" stroke="#60a5fa" strokeWidth="2.5" strokeLinecap="round"
        strokeDasharray="1000" strokeDashoffset={1000 - p*1000}
        style={{transition:"stroke-dashoffset 1.8s ease"}}/>
      {pts.map(([x,y], i) => (
        <circle key={i} cx={x} cy={y} r="3.5" fill="#fff" stroke="#60a5fa" strokeWidth="2"
          style={{opacity:p, transition:`opacity 0.3s ${0.3+i*0.1}s`}}/>
      ))}
      {data.map((d, i) => (
        <text key={i} x={pts[i][0]} y={H-2} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.6)">{d.time}</text>
      ))}
    </svg>
  );
}

/* ── Forecast Slider ───────────────────────────────── */
function ForecastSlider({ data, cvt, unitLabel, isPage, dark, textColor, subColor }) {
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(false);
  const trackRef = useRef(null);
  const drag = useRef({down:false,startX:0,scrollLeft:0});

  const temps = data.map(d => d.temp);
  const minT = Math.min(...temps), maxT = Math.max(...temps), rangeT = maxT - minT || 1;

  useEffect(() => { const t = setTimeout(() => setEntered(true), 80); return () => clearTimeout(t); }, []);

  const onMD = e => { drag.current = {down:true, startX:e.pageX - trackRef.current.offsetLeft, scrollLeft:trackRef.current.scrollLeft}; };
  const onMM = e => { if (!drag.current.down) return; e.preventDefault(); const x = e.pageX - trackRef.current.offsetLeft; trackRef.current.scrollLeft = drag.current.scrollLeft - (x - drag.current.startX); };
  const onMU = () => { drag.current.down = false; };

  const spotBg    = isPage ? (dark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.04)") : "rgba(255,255,255,0.1)";
  const spotBorder= isPage ? (dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)") : "rgba(255,255,255,0.2)";
  const cardActive= isPage ? (dark ? "rgba(96,165,250,0.22)" : "rgba(59,130,246,0.15)") : "rgba(255,255,255,0.18)";
  const cardInact = isPage ? (dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)") : "rgba(255,255,255,0.08)";
  const dotActive = isPage ? "#3b82f6" : "rgba(255,255,255,0.9)";
  const dotInact  = isPage ? (dark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)") : "rgba(255,255,255,0.3)";
  const barFill   = isPage ? "linear-gradient(90deg,#3b82f6,#818cf8)" : "linear-gradient(90deg,#38bdf8,#818cf8)";
  const txtMain   = textColor;
  const txtSub    = isPage ? subColor : "rgba(255,255,255,0.6)";

  return (
    <div style={{marginTop:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
        <div style={{fontSize:13,fontWeight:700,opacity:0.75,letterSpacing:1,color:txtMain}}>
          {isPage ? "TODAY'S HOURLY FORECAST" : "TODAY'S FORECAST"}
        </div>
        <div style={{fontSize:11,opacity:0.5,color:txtMain}}>← scroll →</div>
      </div>

      {/* Spotlight card */}
      <div style={{
        background:spotBg, backdropFilter:"blur(12px)", borderRadius:24, padding:"18px 20px", marginBottom:14,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        border:`1px solid ${spotBorder}`, boxShadow:"0 8px 32px rgba(0,0,0,0.18)",
        transition:"all 0.35s cubic-bezier(.4,0,.2,1)",
      }}>
        <div>
          <div style={{fontSize:13,opacity:0.65,color:txtMain,marginBottom:4}}>{data[active].time}</div>
          <div style={{fontSize:36,fontWeight:900,color:txtMain,lineHeight:1}}>{cvt(data[active].temp)}{unitLabel}</div>
          <div style={{fontSize:12,color:txtSub,marginTop:6}}>↓ {cvt(minT)}{unitLabel} · ↑ {cvt(maxT)}{unitLabel}</div>
        </div>
        <div style={{textAlign:"center"}}>
          <div style={{fontSize:52,lineHeight:1,animation:"floatIcon 3s ease-in-out infinite"}}>{data[active].icon}</div>
          <div style={{marginTop:10,width:80,height:5,borderRadius:3,
            background: isPage ? (dark?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.08)") : "rgba(255,255,255,0.15)",
            overflow:"hidden"}}>
            <div style={{height:"100%",borderRadius:3,background:barFill,
              width:`${((data[active].temp-minT)/rangeT)*100}%`,
              transition:"width 0.5s cubic-bezier(.4,0,.2,1)"}}/>
          </div>
          <div style={{fontSize:10,opacity:0.55,color:txtSub,marginTop:4}}>relative temp</div>
        </div>
      </div>

      {/* Track */}
      <div ref={trackRef} onMouseDown={onMD} onMouseMove={onMM} onMouseUp={onMU} onMouseLeave={onMU}
        style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:8,paddingTop:4,cursor:"grab",scrollbarWidth:"none"}}>
        {data.map((h, i) => {
          const isActive = i === active;
          const hp = (h.temp - minT) / rangeT;
          return (
            <div key={i} onClick={() => setActive(i)} style={{
              minWidth:62, flexShrink:0, borderRadius:18, padding:"10px 6px 8px",
              background: isActive ? cardActive : cardInact,
              border:`1.5px solid ${isActive ? (isPage?"#3b82f6":"rgba(255,255,255,0.55)") : (isPage?(dark?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.06)"):"rgba(255,255,255,0.1)")}`,
              boxShadow: isActive ? (isPage?"0 4px 20px rgba(59,130,246,0.25)":"0 4px 20px rgba(0,0,0,0.2)") : "none",
              cursor:"pointer", textAlign:"center",
              transform: isActive ? "scale(1.06) translateY(-3px)" : entered ? "scale(1) translateY(0)" : "scale(0.85) translateY(12px)",
              opacity: entered ? 1 : 0,
              transition:`all 0.4s cubic-bezier(.4,0,.2,1) ${i*0.045}s`,
            }}>
              <div style={{fontSize:10,opacity:isActive?0.9:0.6,color:txtMain,fontWeight:isActive?700:400}}>{h.time}</div>
              <div style={{fontSize:22,margin:"6px 0",transform:isActive?"scale(1.15)":"scale(1)",transition:"transform 0.3s"}}>{h.icon}</div>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:2,marginBottom:5}}>
                <div style={{width:3,borderRadius:2,background:isActive?dotActive:dotInact,
                  height:`${8+hp*18}px`,transition:"height 0.5s cubic-bezier(.4,0,.2,1)"}}/>
                <div style={{width:7,height:7,borderRadius:"50%",background:isActive?dotActive:dotInact,
                  boxShadow:isActive?`0 0 6px ${dotActive}`:"none",transition:"all 0.3s"}}/>
              </div>
              <div style={{fontSize:12,fontWeight:700,color:txtMain}}>{cvt(h.temp)}{unitLabel}</div>
            </div>
          );
        })}
      </div>

      {/* Dot indicators */}
      <div style={{display:"flex",justifyContent:"center",gap:5,marginTop:10}}>
        {data.map((_,i) => (
          <div key={i} onClick={() => setActive(i)} style={{
            width:i===active?18:5, height:5, borderRadius:3,
            background:i===active?dotActive:dotInact,
            cursor:"pointer", transition:"all 0.3s cubic-bezier(.4,0,.2,1)",
          }}/>
        ))}
      </div>
    </div>
  );
}

/* ── Alerts Modal ──────────────────────────────────── */
function AlertsModal({ onClose, dark }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), 10); return () => clearTimeout(t); }, []);
  const textColor = dark ? "#fff" : "#1a1a2e";
  const subColor  = dark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.45)";
  return (
    <div onClick={onClose} style={{
      position:"fixed", inset:0, zIndex:500, display:"flex", alignItems:"flex-end",
      background: vis ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0)",
      transition:"background 0.3s", backdropFilter: vis ? "blur(4px)" : "none",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width:"100%", maxWidth:420, margin:"0 auto",
        background: dark ? "#0f172a" : "#fff",
        borderRadius:"28px 28px 0 0", padding:"20px 20px 40px",
        transform: vis ? "translateY(0)" : "translateY(100%)",
        transition:"transform 0.4s cubic-bezier(.4,0,.2,1)",
        maxHeight:"85vh", overflowY:"auto",
      }}>
        <div style={{width:40,height:4,borderRadius:2,background:"rgba(255,255,255,0.2)",margin:"0 auto 20px"}}/>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <div>
            <div style={{fontSize:20,fontWeight:800,color:textColor}}>⚠️ Weather Alerts</div>
            <div style={{fontSize:13,color:subColor,marginTop:2}}>{ALERTS.length} active alerts</div>
          </div>
          <button onClick={onClose} style={{background:"rgba(255,255,255,0.1)",border:"none",borderRadius:12,
            width:36,height:36,cursor:"pointer",color:textColor,fontSize:18}}>✕</button>
        </div>
        {ALERTS.map((a,i) => (
          <div key={i} style={{
            background:`${a.color}15`, border:`1.5px solid ${a.color}40`,
            borderRadius:18, padding:"16px 18px", marginBottom:12,
            animation:`fadeUp 0.35s ${i*0.1}s both`,
          }}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:38,height:38,borderRadius:12,background:`${a.color}25`,
                  display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>{a.icon}</div>
                <div style={{fontWeight:700,fontSize:15,color:textColor}}>{a.type}</div>
              </div>
              <div style={{fontSize:11,fontWeight:700,padding:"4px 10px",borderRadius:20,
                background:`${a.color}25`,color:a.color}}>{a.level}</div>
            </div>
            <div style={{fontSize:13,color:subColor,lineHeight:1.6}}>{a.msg}</div>
            <div style={{display:"flex",gap:8,marginTop:12}}>
              <button style={{flex:1,padding:"8px 0",borderRadius:12,border:`1px solid ${a.color}50`,
                background:"transparent",color:a.color,fontSize:12,fontWeight:600,cursor:"pointer"}}>View Details</button>
              <button style={{flex:1,padding:"8px 0",borderRadius:12,border:"none",
                background:a.color,color:"#fff",fontSize:12,fontWeight:600,cursor:"pointer"}}>Get Notified</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════════════ */
export default function App() {
  const [screen, setScreen] = useState("splash");
  const [tab, setTab]       = useState("home");
  const [city, setCity]     = useState("New York");
  const [saved, setSaved]   = useState(["New York","Tokyo","Sydney"]);
  const [recent, setRecent] = useState(["London","Paris"]);
  const [search, setSearch] = useState("");
  const [unit, setUnit]     = useState("C");
  const [dark, setDark]     = useState(true);
  const [notif, setNotif]   = useState(true);
  const [showAlerts, setShowAlerts] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (screen === "splash") {
      const t = setTimeout(() => setScreen("permission"), 2800);
      return () => clearTimeout(t);
    }
  }, [screen]);

  const cvt = t => unit === "C" ? t : Math.round(t*9/5+32);
  const unitLabel = `°${unit}`;
  const w = WEATHER_DATA[city] || WEATHER_DATA["New York"];

  const bgColor   = dark ? "#070a12" : "#f0f4ff";
  const cardBg    = dark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const textColor = dark ? "#fff" : "#1a1a2e";
  const subColor  = dark ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.45)";

  const goCity = c => {
    if (WEATHER_DATA[c]) {
      setCity(c);
      if (!recent.includes(c)) setRecent(p => [c,...p].slice(0,5));
      setTab("home");
    }
  };
  const toggleSave = c => setSaved(p => p.includes(c) ? p.filter(x=>x!==c) : [...p,c]);

  const NAV_TABS = [
    { id:"home",     label:"Home",
      path:<><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></> },
    { id:"forecast", label:"Forecast",
      path:<><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></> },
    { id:"search",   label:"Search",
      path:<><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></> },
    { id:"saved",    label:"Saved",
      path:<><path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z"/></> },
    { id:"settings", label:"Settings",
      path:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></> },
  ];

  /* ── SPLASH ── */
  if (screen === "splash") return (
    <div style={{background:"linear-gradient(160deg,#050810,#0d1a3a,#1a2456)",minHeight:"100vh",
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:20}}>
      <style>{GLOBAL_CSS}</style>
      <div style={{position:"relative"}}>
        <div style={{position:"absolute",inset:-16,borderRadius:"50%",background:"rgba(59,130,246,0.2)",animation:"ripple 2s ease-out infinite"}}/>
        <div style={{width:100,height:100,borderRadius:28,background:"rgba(255,255,255,0.08)",
          backdropFilter:"blur(20px)",display:"flex",alignItems:"center",justifyContent:"center",
          boxShadow:"0 8px 40px rgba(59,130,246,0.4)",animation:"splashPulse 2s ease-in-out infinite",
          border:"1px solid rgba(255,255,255,0.15)"}}>
          <WeatherIcon condition="Partly Cloudy" size={64}/>
        </div>
      </div>
      <div style={{fontSize:34,fontWeight:900,letterSpacing:2,animation:"fadeUp 0.6s 0.3s both",
        background:"linear-gradient(90deg,#fff,#93c5fd)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
        SkyPulse
      </div>
      <div style={{color:"rgba(255,255,255,0.5)",fontSize:13,animation:"fadeUp 0.6s 0.5s both",letterSpacing:1}}>
        YOUR PERSONAL WEATHER COMPANION
      </div>
      <div style={{marginTop:48,width:200,height:3,background:"rgba(255,255,255,0.1)",borderRadius:4,overflow:"hidden"}}>
        <div style={{height:"100%",background:"linear-gradient(90deg,#3b82f6,#93c5fd,#3b82f6)",
          backgroundSize:"200% auto",borderRadius:4,animation:"loadBar 2.5s ease-in-out forwards,shimmer 1.5s linear infinite"}}/>
      </div>
    </div>
  );

  /* ── PERMISSION ── */
  if (screen === "permission") return (
    <div style={{background:"linear-gradient(160deg,#050810,#0d1a3a)",minHeight:"100vh",
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:24,padding:"0 32px"}}>
      <style>{GLOBAL_CSS}</style>
      <div style={{width:120,height:120,borderRadius:32,background:"rgba(59,130,246,0.15)",
        border:"1px solid rgba(59,130,246,0.3)",display:"flex",alignItems:"center",justifyContent:"center",
        animation:"floatIcon 3s ease-in-out infinite"}}>
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
          <circle cx="12" cy="9" r="2.5"/>
        </svg>
      </div>
      <div style={{color:"#fff",fontSize:26,fontWeight:800,textAlign:"center",animation:"fadeUp 0.5s 0.2s both"}}>Enable Location</div>
      <div style={{color:"rgba(255,255,255,0.55)",fontSize:15,textAlign:"center",lineHeight:1.7,animation:"fadeUp 0.5s 0.4s both"}}>
        We need your location to show accurate, real-time weather for your area.
      </div>
      <button onClick={() => setScreen("main")} style={{marginTop:16,width:"100%",padding:"16px 0",borderRadius:16,
        border:"none",background:"linear-gradient(90deg,#3b82f6,#6366f1)",color:"#fff",fontSize:17,fontWeight:700,
        cursor:"pointer",boxShadow:"0 4px 24px rgba(99,102,241,0.5)",animation:"fadeUp 0.5s 0.6s both"}}>
        Allow Location Access
      </button>
      <button onClick={() => { setScreen("main"); setTab("search"); }} style={{width:"100%",padding:"16px 0",
        borderRadius:16,border:"1.5px solid rgba(255,255,255,0.15)",background:"transparent",
        color:"rgba(255,255,255,0.8)",fontSize:17,fontWeight:600,cursor:"pointer",animation:"fadeUp 0.5s 0.8s both"}}>
        Search City Manually
      </button>
    </div>
  );

  /* ── HOME TAB ── */
  const HomeTab = () => (
    <div className="tab-enter" key={refreshKey}>
      <div style={{background:"linear-gradient(180deg,#0a0a0a,#111,#0d0d0d)",
        borderRadius:"0 0 36px 36px",padding:"28px 20px 28px",position:"relative",overflow:"hidden"}}>
        <Particles/>
        {/* Alert badge */}
        <div style={{position:"absolute",top:20,right:20,zIndex:10}}>
          <button onClick={() => setShowAlerts(true)} style={{
            background:"rgba(239,68,68,0.2)",border:"1px solid rgba(239,68,68,0.4)",
            borderRadius:12,padding:"6px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:6}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:"#ef4444",
              boxShadow:"0 0 8px #ef4444",animation:"twinkle 1s ease-in-out infinite"}}/>
            <span style={{fontSize:11,fontWeight:700,color:"#ef4444"}}>3 ALERTS</span>
          </button>
        </div>
        {/* City */}
        <div style={{animation:"fadeUp 0.4s both",position:"relative",zIndex:5}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
              <circle cx="12" cy="9" r="2.5"/>
            </svg>
            <div style={{fontSize:17,fontWeight:700,color:"#fff"}}>{city}</div>
            <button onClick={() => toggleSave(city)} style={{marginLeft:"auto",background:"rgba(255,255,255,0.08)",
              border:"1px solid rgba(255,255,255,0.12)",borderRadius:10,padding:"5px 10px",cursor:"pointer",fontSize:14}}>
              {saved.includes(city) ? "🔖" : "➕"}
            </button>
          </div>
          <div style={{fontSize:12,color:"rgba(255,255,255,0.4)",marginTop:2}}>{new Date().toDateString()}</div>
        </div>
        {/* Icon */}
        <div style={{display:"flex",justifyContent:"center",padding:"20px 0 8px",position:"relative",zIndex:5}}>
          <div style={{animation:"floatIcon 4s ease-in-out infinite"}}><WeatherIcon condition={w.condition} size={120}/></div>
        </div>
        {/* Temp */}
        <div style={{textAlign:"center",position:"relative",zIndex:5,animation:"fadeUp 0.5s 0.15s both"}}>
          <div style={{fontSize:80,fontWeight:900,lineHeight:1,
            background:"linear-gradient(180deg,#fff 40%,rgba(255,255,255,0.5))",
            WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
            {cvt(w.temp)}{unitLabel}
          </div>
          <div style={{fontSize:18,fontWeight:600,color:"rgba(255,255,255,0.8)",marginTop:4}}>{w.condition}</div>
          <div style={{fontSize:13,color:"rgba(255,255,255,0.4)",marginTop:4}}>Feels like {cvt(w.feels)}{unitLabel}</div>
        </div>
        {/* Stat cards */}
        <div style={{display:"flex",gap:10,marginTop:24,position:"relative",zIndex:5,animation:"fadeUp 0.5s 0.2s both"}}>
          <div style={{flex:1,background:"rgba(255,255,255,0.06)",backdropFilter:"blur(16px)",
            border:"1px solid rgba(255,255,255,0.1)",borderRadius:20,padding:"14px 8px",textAlign:"center"}}>
            <div style={{display:"flex",justifyContent:"center",position:"relative"}}>
              <Gauge value={w.humidity} max={100} color="#38bdf8" size={72}/>
              <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)",
                fontSize:11,fontWeight:800,color:"#fff"}}><AnimCounter target={w.humidity} suffix="%"/></div>
            </div>
            <div style={{fontSize:16,marginTop:6}}>💧</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.5)",marginTop:2}}>Humidity</div>
          </div>
          <div style={{flex:1,background:"rgba(255,255,255,0.06)",backdropFilter:"blur(16px)",
            border:"1px solid rgba(255,255,255,0.1)",borderRadius:20,padding:"14px 8px",textAlign:"center"}}>
            <div style={{display:"flex",justifyContent:"center",alignItems:"center",height:50,
              borderRadius:12,background:"rgba(0,0,0,0.3)",overflow:"hidden"}}><WindAnim/></div>
            <div style={{fontSize:16,marginTop:6}}>💨</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.5)",marginTop:2}}>Wind</div>
            <div style={{fontSize:13,fontWeight:800,color:"#fff",marginTop:2}}><AnimCounter target={w.wind} suffix="km/h"/></div>
          </div>
          <div style={{flex:1,background:"rgba(255,255,255,0.06)",backdropFilter:"blur(16px)",
            border:"1px solid rgba(255,255,255,0.1)",borderRadius:20,padding:"14px 8px",textAlign:"center"}}>
            <div style={{display:"flex",justifyContent:"center"}}><RainDrop value={w.rain}/></div>
            <div style={{fontSize:16,marginTop:4}}>🌧️</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.5)",marginTop:2}}>Rain</div>
            <div style={{fontSize:13,fontWeight:800,color:"#fff",marginTop:2}}><AnimCounter target={w.rain} suffix="%"/></div>
          </div>
        </div>
        {/* Forecast slider */}
        <div style={{position:"relative",zIndex:5}}>
          <ForecastSlider data={HOURLY} cvt={cvt} unitLabel={unitLabel}
            isPage={false} dark={dark} textColor="#fff" subColor="rgba(255,255,255,0.6)"/>
        </div>
      </div>
      {/* AI Summary */}
      <div style={{margin:"16px 16px 0",animation:"fadeUp 0.5s 0.3s both"}}>
        <GlassCard style={{background:dark?"rgba(99,102,241,0.12)":"rgba(99,102,241,0.08)",border:"1px solid rgba(99,102,241,0.25)"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <div style={{width:28,height:28,borderRadius:8,background:"rgba(99,102,241,0.3)",
              display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>✨</div>
            <div style={{fontSize:12,fontWeight:700,color:"#818cf8",letterSpacing:1}}>AI WEATHER SUMMARY</div>
          </div>
          <div style={{fontSize:14,color:textColor,lineHeight:1.7}}>
            Today will be <b>{w.condition.toLowerCase()}</b> with a high of <b>{cvt(w.temp)}{unitLabel}</b>.
            Humidity is {w.humidity}% — {w.humidity>70?"expect a muggy feel":"relatively comfortable"}.
            {w.rain>50?" ☂️ Carry an umbrella!":" No rain expected. Enjoy your day!"}
          </div>
        </GlassCard>
      </div>
      {/* Details grid */}
      <div style={{margin:"16px 16px 0",animation:"fadeUp 0.5s 0.4s both"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
          <div style={{fontSize:13,fontWeight:700,color:subColor,letterSpacing:1}}>WEATHER DETAILS</div>
          <button onClick={() => setTab("details")} style={{fontSize:12,color:"#3b82f6",background:"none",border:"none",cursor:"pointer",fontWeight:600}}>See all →</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
          {[["🌞","UV Index",w.uv,w.uv>7?"🔴 High":w.uv>4?"🟡 Mod":"🟢 Low"],
            ["🌡️","Pressure",w.pressure+" hPa","Normal"],
            ["👁️","Visibility",w.visibility+" km",w.visibility>10?"Excellent":"Good"],
            ["🏭","AQI",w.aqi,w.aqi<50?"Good":w.aqi<100?"Moderate":"Unhealthy"],
          ].map(([ic,label,val,sub],i) => (
            <GlassCard key={label} style={{padding:"14px",animation:`fadeUp 0.35s ${0.4+i*0.07}s both`}}>
              <div style={{fontSize:24}}>{ic}</div>
              <div style={{fontSize:11,color:subColor,marginTop:6}}>{label}</div>
              <div style={{fontSize:18,fontWeight:800,color:textColor,marginTop:3}}>{val}</div>
              <div style={{fontSize:10,color:"#60a5fa",marginTop:3}}>{sub}</div>
            </GlassCard>
          ))}
        </div>
      </div>
      <div style={{height:24}}/>
    </div>
  );

  /* ── FORECAST TAB ── */
  const ForecastTab = () => (
    <div className="tab-enter" style={{padding:"20px 16px",color:textColor}}>
      <div style={{fontSize:22,fontWeight:800,marginBottom:4,animation:"fadeUp 0.4s both"}}>Forecast</div>
      <div style={{color:subColor,fontSize:13,marginBottom:4,animation:"fadeUp 0.4s 0.05s both"}}>{city}</div>
      <ForecastSlider data={HOURLY} cvt={cvt} unitLabel={unitLabel}
        isPage={true} dark={dark} textColor={textColor} subColor={subColor}/>
      <div style={{marginTop:28,fontSize:16,fontWeight:800,marginBottom:16,animation:"fadeUp 0.4s 0.3s both"}}>
        7-Day Forecast
      </div>
      <GlassCard style={{padding:"8px 12px",animation:"fadeUp 0.4s 0.35s both"}}>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {WEEKLY.map((d,i) => (
            <div key={i} style={{display:"flex",alignItems:"center",borderRadius:14,padding:"12px 8px",
              animation:`fadeUp 0.4s ${i*0.07+0.3}s both`}}>
              <div style={{width:48,fontWeight:700,fontSize:14,color:textColor}}>{d.day}</div>
              <div style={{fontSize:24,margin:"0 10px"}}>{d.icon}</div>
              <div style={{flex:1}}>
                <div style={{width:"100%",height:5,borderRadius:3,background:"rgba(255,255,255,0.1)",overflow:"hidden"}}>
                  <div style={{height:"100%",borderRadius:3,
                    background:d.rain>60?"#3b82f6":d.rain>30?"#60a5fa":"#93c5fd",
                    width:`${d.rain}%`,transition:`width 1s ${i*0.1}s ease`}}/>
                </div>
                <div style={{fontSize:10,color:subColor,marginTop:3}}>🌧️ {d.rain}%</div>
              </div>
              <div style={{fontSize:12,color:subColor,marginRight:8}}>{cvt(d.min)}{unitLabel}</div>
              <div style={{fontSize:14,fontWeight:700,color:textColor}}>{cvt(d.max)}{unitLabel}</div>
            </div>
          ))}
        </div>
      </GlassCard>
      <GlassCard style={{marginTop:16,animation:"fadeUp 0.4s 0.5s both"}}>
        <div style={{fontSize:12,fontWeight:700,color:subColor,letterSpacing:1,marginBottom:10}}>TEMPERATURE TREND</div>
        <TempGraph data={HOURLY}/>
      </GlassCard>
      <div style={{height:24}}/>
    </div>
  );

  /* ── SEARCH TAB ── */
  const SearchTab = () => {
    const filtered = POPULAR.filter(c => c.toLowerCase().includes(search.toLowerCase()));
    const accents = {Sunny:"#f97316",Cloudy:"#6366f1","Partly Cloudy":"#8b5cf6",Rainy:"#3b82f6",Storm:"#ef4444"};
    return (
      <div className="tab-enter" style={{padding:"20px 16px",color:textColor}}>
        <div style={{fontSize:22,fontWeight:800,marginBottom:16,animation:"fadeUp 0.4s both"}}>Search City</div>
        <div style={{display:"flex",alignItems:"center",background:cardBg,borderRadius:16,padding:"12px 16px",
          border:`1px solid ${search?"#3b82f6":(dark?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.08)")}`,
          gap:10,marginBottom:20,animation:"fadeUp 0.4s 0.05s both",
          boxShadow:search?"0 0 0 2px rgba(59,130,246,0.3)":"none",transition:"all 0.3s"}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={subColor} strokeWidth="2">
            <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>
          </svg>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search for a city..."
            style={{flex:1,background:"none",border:"none",outline:"none",fontSize:15,color:textColor}}/>
          {search && <button onClick={() => setSearch("")} style={{background:"none",border:"none",fontSize:16,cursor:"pointer",color:subColor}}>✕</button>}
        </div>
        {recent.length > 0 && !search && (
          <div style={{marginBottom:24,animation:"fadeUp 0.4s 0.1s both"}}>
            <div style={{fontSize:11,fontWeight:700,color:subColor,letterSpacing:1,marginBottom:12}}>RECENT SEARCHES</div>
            {recent.map((c,i) => (
              <button key={c} onClick={() => goCity(c)} style={{display:"flex",alignItems:"center",width:"100%",
                background:cardBg,border:`1px solid ${dark?"rgba(255,255,255,0.07)":"rgba(0,0,0,0.06)"}`,
                borderRadius:14,padding:"12px 16px",marginBottom:8,cursor:"pointer",color:textColor,gap:12,
                animation:`fadeUp 0.35s ${i*0.07}s both`,transition:"all 0.2s"}}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={subColor} strokeWidth="2">
                  <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>
                </svg>
                <span style={{fontWeight:600,flex:1,textAlign:"left"}}>{c}</span>
                <span style={{opacity:0.5,fontSize:14}}>{cvt(WEATHER_DATA[c]?.temp)}{unitLabel}</span>
              </button>
            ))}
          </div>
        )}
        <div style={{fontSize:11,fontWeight:700,color:subColor,letterSpacing:1,marginBottom:12,animation:"fadeUp 0.4s 0.15s both"}}>
          {search ? "RESULTS" : "POPULAR CITIES"}
        </div>
        {filtered.map((c,i) => {
          const wd = WEATHER_DATA[c];
          const accent = accents[wd?.condition] || "#6366f1";
          return (
            <button key={c} onClick={() => goCity(c)} style={{display:"flex",alignItems:"center",width:"100%",
              background: c===city ? `${accent}22` : cardBg,
              border:`1px solid ${c===city ? accent : (dark?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.06)")}`,
              borderRadius:16,padding:"14px 16px",marginBottom:10,cursor:"pointer",color:textColor,gap:12,
              animation:`fadeUp 0.35s ${i*0.07+0.1}s both`,transition:"all 0.35s"}}>
              <div style={{width:44,height:44,borderRadius:12,background:`${accent}22`,
                display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <WeatherIcon condition={wd?.condition} size={34}/>
              </div>
              <div style={{flex:1,textAlign:"left"}}>
                <div style={{fontWeight:700,fontSize:15}}>{c}</div>
                <div style={{fontSize:12,color:subColor,marginTop:2}}>{wd?.condition}</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontWeight:800,fontSize:20}}>{cvt(wd?.temp)}{unitLabel}</div>
                <div style={{fontSize:11,color:subColor}}>Feels {cvt(wd?.feels)}{unitLabel}</div>
              </div>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div style={{textAlign:"center",color:subColor,padding:"40px 0",animation:"fadeIn 0.4s both"}}>
            <div style={{fontSize:48,marginBottom:12}}>🌍</div>
            <div>No city found for "<b>{search}</b>"</div>
          </div>
        )}
        <div style={{height:24}}/>
      </div>
    );
  };

  /* ── SAVED TAB ── */
  const SavedTab = () => {
    const accents = {Sunny:"#f97316","Partly Cloudy":"#8b5cf6",Cloudy:"#6366f1",Rainy:"#3b82f6",Storm:"#ef4444"};
    return (
      <div className="tab-enter" style={{padding:"20px 16px",color:textColor}}>
        <div style={{fontSize:22,fontWeight:800,marginBottom:4}}>Saved Locations</div>
        <div style={{color:subColor,fontSize:13,marginBottom:20}}>Tap to switch · ✕ to remove</div>
        {saved.length === 0 && (
          <div style={{textAlign:"center",color:subColor,marginTop:60,fontSize:15}}>No saved cities yet.</div>
        )}
        {saved.map((c,i) => {
          const wd = WEATHER_DATA[c];
          const accent = accents[wd?.condition] || "#6366f1";
          return (
            <div key={c} onClick={() => goCity(c)} style={{
              background:dark?`linear-gradient(135deg,${accent}22,rgba(255,255,255,0.04))`:`linear-gradient(135deg,${accent}15,rgba(255,255,255,0.8))`,
              border:`1px solid ${accent}35`,borderRadius:22,padding:"18px",marginBottom:12,cursor:"pointer",
              position:"relative",animation:`fadeUp 0.4s ${i*0.08}s both`,transition:"transform 0.2s",
              backdropFilter:"blur(16px)"}}>
              <button onClick={e => { e.stopPropagation(); toggleSave(c); }} style={{position:"absolute",top:12,right:12,
                background:"rgba(255,255,255,0.1)",border:"none",borderRadius:8,width:28,height:28,
                cursor:"pointer",color:textColor,fontSize:14}}>✕</button>
              <div style={{fontSize:16,fontWeight:800,color:textColor}}>{c}</div>
              <div style={{fontSize:12,color:subColor,marginTop:2}}>{wd?.condition}</div>
              <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginTop:10}}>
                <div style={{fontSize:44,fontWeight:900,background:`linear-gradient(180deg,${textColor},${accent})`,
                  WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{cvt(wd?.temp)}{unitLabel}</div>
                <div style={{animation:`floatIcon ${3+i*0.4}s ease-in-out infinite`}}>
                  <WeatherIcon condition={wd?.condition} size={52}/>
                </div>
              </div>
            </div>
          );
        })}
        <div style={{height:24}}/>
      </div>
    );
  };

  /* ── DETAILS TAB ── */
  const DetailsTab = () => (
    <div className="tab-enter" style={{padding:"20px 16px",color:textColor}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
        <button onClick={() => setTab("home")} style={{background:cardBg,border:"none",borderRadius:12,
          padding:"8px 14px",cursor:"pointer",color:textColor,fontSize:18}}>←</button>
        <div>
          <div style={{fontSize:20,fontWeight:800}}>Weather Details</div>
          <div style={{color:subColor,fontSize:13}}>{city}</div>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
        {[["🌞","UV Index",w.uv,w.uv>7?"High":w.uv>4?"Moderate":"Low"],
          ["📊","Pressure",w.pressure+" hPa","Normal"],
          ["👁️","Visibility",w.visibility+" km",w.visibility>10?"Excellent":"Good"],
          ["🌅","Sunrise",w.sunrise,""],["🌇","Sunset",w.sunset,""],
          ["🏭","AQI",w.aqi,w.aqi<50?"Good":w.aqi<100?"Moderate":"Unhealthy"],
        ].map(([ic,label,val,sub],i) => (
          <GlassCard key={label} style={{animation:`fadeUp 0.35s ${i*0.07}s both`}}>
            <div style={{fontSize:28}}>{ic}</div>
            <div style={{fontSize:12,color:subColor,marginTop:8}}>{label}</div>
            <div style={{fontSize:20,fontWeight:800,color:textColor,marginTop:4}}>{val}</div>
            {sub && <div style={{fontSize:11,marginTop:4,color:"#60a5fa"}}>{sub}</div>}
          </GlassCard>
        ))}
      </div>
      <div style={{height:24}}/>
    </div>
  );

  /* ── SETTINGS TAB ── */
  const SettingsTab = () => (
    <div className="tab-enter" style={{padding:"20px 16px",color:textColor}}>
      <div style={{fontSize:22,fontWeight:800,marginBottom:24}}>Settings</div>
      {[
        {ic:"🌡️",label:"Temperature Unit",sub:"Switch between °C and °F",ctrl:(
          <div style={{display:"flex",background:cardBg,borderRadius:10,overflow:"hidden",
            border:`1px solid ${dark?"rgba(255,255,255,0.1)":"rgba(0,0,0,0.08)"}`}}>
            {["C","F"].map(u => (
              <button key={u} onClick={() => setUnit(u)} style={{padding:"6px 14px",border:"none",cursor:"pointer",
                fontWeight:700,background:unit===u?"#3b82f6":"transparent",
                color:unit===u?"#fff":textColor,transition:"all .2s",borderRadius:8}}>°{u}</button>
            ))}
          </div>
        )},
        {ic:"🌙",label:"Dark Mode",sub:"Enable dark theme",ctrl:(
          <div onClick={() => setDark(p => !p)} style={{width:46,height:26,borderRadius:13,
            background:dark?"#3b82f6":"#ccc",cursor:"pointer",position:"relative",transition:"background .3s"}}>
            <div style={{position:"absolute",top:3,left:dark?22:3,width:20,height:20,
              borderRadius:"50%",background:"#fff",transition:"left .3s"}}/>
          </div>
        )},
        {ic:"🔔",label:"Notifications",sub:"Weather alerts & updates",ctrl:(
          <div onClick={() => setNotif(p => !p)} style={{width:46,height:26,borderRadius:13,
            background:notif?"#3b82f6":"#ccc",cursor:"pointer",position:"relative",transition:"background .3s"}}>
            <div style={{position:"absolute",top:3,left:notif?22:3,width:20,height:20,
              borderRadius:"50%",background:"#fff",transition:"left .3s"}}/>
          </div>
        )},
        {ic:"⚠️",label:"Weather Alerts",sub:"View active alerts",ctrl:(
          <button onClick={() => setShowAlerts(true)} style={{background:"rgba(239,68,68,0.15)",
            border:"1px solid rgba(239,68,68,0.3)",borderRadius:10,padding:"6px 12px",
            cursor:"pointer",color:"#ef4444",fontSize:12,fontWeight:700}}>3 Active</button>
        )},
      ].map((s,i) => (
        <GlassCard key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",
          marginBottom:12,animation:`fadeUp 0.35s ${i*0.08}s both`}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{fontSize:22}}>{s.ic}</div>
            <div>
              <div style={{fontWeight:700,fontSize:15,color:textColor}}>{s.label}</div>
              <div style={{color:subColor,fontSize:12,marginTop:2}}>{s.sub}</div>
            </div>
          </div>
          {s.ctrl}
        </GlassCard>
      ))}
      <GlassCard style={{animation:"fadeUp 0.4s 0.35s both"}}>
        <div style={{fontWeight:700,fontSize:12,color:subColor,letterSpacing:1,marginBottom:10}}>ABOUT</div>
        <div style={{fontSize:14,color:subColor}}>SkyPulse v2.0 Premium · Built with ❤️</div>
      </GlassCard>
      <div style={{height:24}}/>
    </div>
  );

  /* ── TAB ROUTER ── */
  const renderContent = () => {
    if (tab === "home")     return <HomeTab/>;
    if (tab === "forecast") return <ForecastTab/>;
    if (tab === "search")   return <SearchTab/>;
    if (tab === "saved")    return <SavedTab/>;
    if (tab === "details")  return <DetailsTab/>;
    if (tab === "settings") return <SettingsTab/>;
    return null;
  };

  return (
    <div style={{maxWidth:420,margin:"0 auto",minHeight:"100vh",background:bgColor,
      display:"flex",flexDirection:"column",position:"relative"}}>
      <style>{GLOBAL_CSS}</style>
      <div style={{flex:1,overflowY:"auto",paddingBottom:80}}>{renderContent()}</div>

      {/* Bottom Nav */}
      <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:420,
        background:dark?"rgba(7,10,18,0.97)":"rgba(255,255,255,0.97)",
        backdropFilter:"blur(28px)",
        borderTop:`1px solid ${dark?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.07)"}`,
        display:"flex",justifyContent:"space-around",alignItems:"center",
        padding:"10px 8px 16px",zIndex:100,
        boxShadow:dark?"0 -12px 40px rgba(0,0,0,0.5)":"0 -8px 32px rgba(0,0,0,0.08)"}}>
        {NAV_TABS.map(t => {
          const isActive = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} style={{display:"flex",flexDirection:"column",
              alignItems:"center",gap:4,background:"none",border:"none",cursor:"pointer",padding:"0 10px",
              position:"relative",outline:"none"}}>
              <div style={{position:"absolute",top:-6,left:"50%",transform:"translateX(-50%)",
                width:isActive?48:0,height:isActive?32:0,borderRadius:16,
                background:isActive?(dark?"rgba(59,130,246,0.22)":"rgba(59,130,246,0.12)"):"transparent",
                transition:"all 0.35s cubic-bezier(.4,0,.2,1)"}}/>
              <div style={{width:22,height:22,position:"relative",zIndex:1,
                color:isActive?"#3b82f6":(dark?"rgba(255,255,255,0.35)":"rgba(0,0,0,0.35)"),
                transform:isActive?"translateY(-2px) scale(1.18)":"scale(1)",
                transition:"all 0.35s cubic-bezier(.34,1.56,.64,1)"}}>
                <svg viewBox="0 0 24 24" fill={isActive&&t.id==="saved"?"#3b82f6":"none"}
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  style={{width:"100%",height:"100%"}}>
                  {t.path}
                </svg>
              </div>
              <span style={{fontSize:9.5,fontWeight:isActive?700:500,letterSpacing:0.3,
                color:isActive?"#3b82f6":(dark?"rgba(255,255,255,0.35)":"rgba(0,0,0,0.38)"),
                transition:"color 0.25s"}}>{t.label}</span>
              <div style={{width:isActive?4:0,height:4,borderRadius:"50%",background:"#3b82f6",
                boxShadow:isActive?"0 0 6px #3b82f6":"none",
                transition:"all 0.3s cubic-bezier(.4,0,.2,1)"}}/>
            </button>
          );
        })}
      </div>

      {showAlerts && <AlertsModal onClose={() => setShowAlerts(false)} dark={dark}/>}
    </div>
  );
}
