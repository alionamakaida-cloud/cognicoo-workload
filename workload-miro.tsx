import { useState, useMemo, useCallback } from "react";

const MONTHS = ["Січ","Лют","Бер","Кві","Тра","Чер","Лип","Сер","Вер","Жов","Лис","Гру"];
const MONTH_FULL = ["Січень","Лютий","Березень","Квітень","Травень","Червень","Липень","Серпень","Вересень","Жовтень","Листопад","Грудень"];
const WEEKS_PER_MONTH = [5,4,4,5,4,5,4,5,4,5,4,5];
const TEAM_COLORS = {"Андрій":"#6366f1","Таня":"#f59e0b","Альона":"#10b981"};

const CAT_COLORS = {
  "Проєкт":"#818cf8","Ретрит":"#f472b6","Подкаст":"#34d399",
  "Вебінар":"#fbbf24","Клієнт":"#fb923c","Задача":"#94a3b8"
};
const CAT_BG = {
  "Проєкт":"#312e81","Ретрит":"#831843","Подкаст":"#064e3b",
  "Вебінар":"#78350f","Клієнт":"#7c2d12","Задача":"#1e293b"
};

const initItems = [
  {id:1,name:"Soft sich",cat:"Проєкт",team:["Андрій","Таня","Альона"],months:[0,1,2,3,4,5,6,7,8,9,10,11],effort:3},
  {id:2,name:"Lantec",cat:"Проєкт",team:["Андрій","Альона"],months:[0,1,2,3,4,5],effort:2},
  {id:3,name:"Blagoda (Коробка)",cat:"Проєкт",team:["Таня","Альона"],months:[1,2,3,4,5,6],effort:2},
  {id:4,name:"KIDDISVIT (Овчинніков)",cat:"Проєкт",team:["Андрій","Таня"],months:[2,3,4,5,6,7],effort:3},
  {id:5,name:"VBET",cat:"Проєкт",team:["Андрій"],months:[0,1,2,3,4,5,6,7,8,9,10,11],effort:2},
  {id:6,name:"Ретрит (травень)",cat:"Ретрит",team:["Андрій","Таня","Альона"],months:[3,4],effort:4},
  {id:7,name:"Ретрит (осінь)",cat:"Ретрит",team:["Андрій","Таня","Альона"],months:[8,9],effort:4},
  {id:8,name:"Записи подкастів",cat:"Подкаст",team:["Альона"],months:[0,1,2,3,4,5,6,7,8,9,10,11],effort:1},
  {id:9,name:"Вебінар (березень)",cat:"Вебінар",team:["Андрій","Таня","Альона"],months:[2],effort:3},
  {id:10,name:"Сергій Салата",cat:"Клієнт",team:["Альона"],months:[0,1,2,3],effort:2},
  {id:11,name:"Едуард Чудайкін",cat:"Клієнт",team:["Таня"],months:[1,2,3,4],effort:2},
];

const getIntColor = (v, max) => {
  if (max === 0) return "#1e293b";
  const r = v / max;
  if (r <= 0.3) return "#064e3b";
  if (r <= 0.5) return "#166534";
  if (r <= 0.7) return "#854d0e";
  if (r <= 0.85) return "#9a3412";
  return "#991b1b";
};
const getIntBorder = (v, max) => {
  if (max === 0) return "#334155";
  const r = v / max;
  if (r <= 0.3) return "#22c55e";
  if (r <= 0.5) return "#4ade80";
  if (r <= 0.7) return "#eab308";
  if (r <= 0.85) return "#f97316";
  return "#ef4444";
};

export default function App() {
  const [items, setItems] = useState(initItems);
  const [nextId, setNextId] = useState(12);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({name:"",cat:"Проєкт",team:[],months:[],effort:2});
  const [filter, setFilter] = useState("all");
  const [editId, setEditId] = useState(null);

  const teamMembers = Object.keys(TEAM_COLORS);

  const heatmap = useMemo(() => {
    const map = {};
    teamMembers.forEach(t => { map[t] = new Array(12).fill(0); });
    items.forEach(it => {
      it.months.forEach(m => {
        it.team.forEach(t => { if(map[t]) map[t][m] += it.effort; });
      });
    });
    return map;
  }, [items]);

  const maxEffort = useMemo(() => {
    let mx = 1;
    Object.values(heatmap).forEach(arr => arr.forEach(v => { if(v > mx) mx = v; }));
    return mx;
  }, [heatmap]);

  const totalByMonth = useMemo(() => {
    const arr = new Array(12).fill(0);
    items.forEach(it => it.months.forEach(m => { arr[m] += it.effort * it.team.length; }));
    return arr;
  }, [items]);

  const toggleMonth = (m) => {
    setForm(f => ({...f, months: f.months.includes(m) ? f.months.filter(x=>x!==m) : [...f.months, m]}));
  };
  const toggleTeam = (t) => {
    setForm(f => ({...f, team: f.team.includes(t) ? f.team.filter(x=>x!==t) : [...f.team, t]}));
  };

  const saveItem = () => {
    if(!form.name.trim() || form.team.length===0 || form.months.length===0) return;
    if(editId !== null) {
      setItems(prev => prev.map(it => it.id === editId ? {...form, id: editId} : it));
      setEditId(null);
    } else {
      setItems(prev => [...prev, {...form, id: nextId}]);
      setNextId(n => n+1);
    }
    setForm({name:"",cat:"Проєкт",team:[],months:[],effort:2});
    setShowAdd(false);
  };

  const startEdit = (it) => {
    setForm({name:it.name,cat:it.cat,team:[...it.team],months:[...it.months],effort:it.effort});
    setEditId(it.id);
    setShowAdd(true);
  };

  const deleteItem = (id) => {
    setItems(prev => prev.filter(it => it.id !== id));
    if(editId === id) { setEditId(null); setShowAdd(false); }
  };

  const filtered = filter === "all" ? items : items.filter(it => it.cat === filter);

  const s = {
    wrap: { fontFamily:"system-ui,-apple-system,sans-serif", background:"#0f172a", color:"#e2e8f0", minHeight:"100vh", padding:20 },
    h1: { fontSize:22, fontWeight:700, marginBottom:2 },
    sub: { color:"#64748b", fontSize:13, marginBottom:16 },
    card: { background:"#1e293b", borderRadius:12, padding:16, marginBottom:16 },
    h2: { fontSize:15, fontWeight:600, marginBottom:10 },
    btn: (bg,clr) => ({ background:bg, color:clr||"#fff", border:"none", borderRadius:8, padding:"7px 14px", cursor:"pointer", fontSize:13, fontWeight:500 }),
    chip: (active,bg,clr) => ({ background: active ? bg : "#334155", color: active ? clr||"#fff" : "#94a3b8", border:"none", borderRadius:20, padding:"5px 12px", cursor:"pointer", fontSize:12, fontWeight:500, transition:"all .15s" }),
    input: { background:"#0f172a", border:"1px solid #334155", borderRadius:8, padding:"7px 10px", color:"#e2e8f0", fontSize:13, width:"100%" },
  };

  return (
    <div style={s.wrap}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:8,marginBottom:4}}>
        <div>
          <h1 style={s.h1}>COGNICOO — Навантаження 2026</h1>
          <p style={s.sub}>Інтерактивна дошка планування</p>
        </div>
        <button onClick={()=>{setShowAdd(!showAdd);setEditId(null);setForm({name:"",cat:"Проєкт",team:[],months:[],effort:2});}} style={s.btn("#6366f1")}>
          {showAdd ? "✕ Закрити" : "+ Додати"}
        </button>
      </div>

      {/* Add/Edit form */}
      {showAdd && (
        <div style={{...s.card, borderLeft:"4px solid #6366f1"}}>
          <h2 style={s.h2}>{editId ? "Редагувати" : "Додати клієнта / задачу"}</h2>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
            <div>
              <label style={{fontSize:11,color:"#94a3b8",display:"block",marginBottom:4}}>Назва</label>
              <input style={s.input} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Назва проєкту / клієнта" />
            </div>
            <div>
              <label style={{fontSize:11,color:"#94a3b8",display:"block",marginBottom:4}}>Категорія</label>
              <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
                {Object.keys(CAT_COLORS).map(c=>(
                  <button key={c} onClick={()=>setForm(f=>({...f,cat:c}))} style={s.chip(form.cat===c, CAT_COLORS[c])}>{c}</button>
                ))}
              </div>
            </div>
          </div>
          <div style={{marginBottom:10}}>
            <label style={{fontSize:11,color:"#94a3b8",display:"block",marginBottom:4}}>Команда</label>
            <div style={{display:"flex",gap:4}}>
              {teamMembers.map(t=>(
                <button key={t} onClick={()=>toggleTeam(t)} style={s.chip(form.team.includes(t), TEAM_COLORS[t])}>{t}</button>
              ))}
            </div>
          </div>
          <div style={{marginBottom:10}}>
            <label style={{fontSize:11,color:"#94a3b8",display:"block",marginBottom:4}}>Місяці</label>
            <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
              {MONTHS.map((m,i)=>(
                <button key={i} onClick={()=>toggleMonth(i)} style={{...s.chip(form.months.includes(i),"#475569","#fff"),minWidth:36,textAlign:"center"}}>{m}</button>
              ))}
            </div>
          </div>
          <div style={{marginBottom:12}}>
            <label style={{fontSize:11,color:"#94a3b8",display:"block",marginBottom:4}}>Інтенсивність: {form.effort}/5</label>
            <div style={{display:"flex",gap:4}}>
              {[1,2,3,4,5].map(v=>(
                <button key={v} onClick={()=>setForm(f=>({...f,effort:v}))} style={{...s.chip(form.effort>=v,"#6366f1"),width:32,textAlign:"center",padding:"5px 0"}}>{v}</button>
              ))}
            </div>
          </div>
          <button onClick={saveItem} style={s.btn("#22c55e")}>{editId ? "Зберегти" : "Додати"}</button>
        </div>
      )}

      {/* Heatmap */}
      <div style={s.card}>
        <h2 style={s.h2}>Heatmap навантаження по команді</h2>
        <div style={{overflowX:"auto"}}>
          <table style={{borderCollapse:"separate",borderSpacing:3,width:"100%"}}>
            <thead>
              <tr>
                <th style={{textAlign:"left",fontSize:11,color:"#64748b",padding:"4px 6px",minWidth:70}}></th>
                {MONTHS.map((m,i)=><th key={i} style={{fontSize:11,color:"#64748b",padding:"4px 4px",textAlign:"center",minWidth:40}}>{m}</th>)}
              </tr>
            </thead>
            <tbody>
              {teamMembers.map(t=>(
                <tr key={t}>
                  <td style={{fontSize:13,fontWeight:500,padding:"4px 6px"}}>
                    <span style={{display:"inline-block",width:8,height:8,borderRadius:"50%",background:TEAM_COLORS[t],marginRight:6}}/>
                    {t}
                  </td>
                  {heatmap[t].map((v,mi)=>(
                    <td key={mi} style={{
                      background:getIntColor(v,maxEffort),
                      border:`2px solid ${getIntBorder(v,maxEffort)}`,
                      borderRadius:6,textAlign:"center",padding:"8px 2px",fontSize:12,fontWeight:600,color:"#e2e8f0",minWidth:40
                    }}>{v||"—"}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <td style={{fontSize:11,color:"#64748b",padding:"4px 6px",fontWeight:600}}>Всього</td>
                {totalByMonth.map((v,i)=>(
                  <td key={i} style={{textAlign:"center",fontSize:11,color:"#94a3b8",padding:"4px 2px",fontWeight:600}}>{v}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
        <div style={{display:"flex",gap:10,marginTop:10,fontSize:11,color:"#64748b",flexWrap:"wrap"}}>
          {[{l:"Вільно",c:"#064e3b",b:"#22c55e"},{l:"Помірно",c:"#166534",b:"#4ade80"},{l:"Нормально",c:"#854d0e",b:"#eab308"},{l:"Багато",c:"#9a3412",b:"#f97316"},{l:"Перевантаження",c:"#991b1b",b:"#ef4444"}].map((x,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:4}}>
              <div style={{width:14,height:14,borderRadius:4,background:x.c,border:`2px solid ${x.b}`}}/>{x.l}
            </div>
          ))}
        </div>
      </div>

      {/* Timeline Gantt */}
      <div style={s.card}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8,marginBottom:10}}>
          <h2 style={{...s.h2,margin:0}}>Таймлайн проєктів та задач</h2>
          <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
            <button onClick={()=>setFilter("all")} style={s.chip(filter==="all","#475569")}>Всі</button>
            {Object.keys(CAT_COLORS).map(c=>(
              <button key={c} onClick={()=>setFilter(c)} style={s.chip(filter===c,CAT_COLORS[c])}>{c}</button>
            ))}
          </div>
        </div>
        <div style={{overflowX:"auto"}}>
          {/* Month headers */}
          <div style={{display:"grid",gridTemplateColumns:"180px repeat(12,1fr)",gap:2,marginBottom:2}}>
            <div/>
            {MONTHS.map((m,i)=><div key={i} style={{textAlign:"center",fontSize:11,color:"#64748b",padding:"4px 0"}}>{m}</div>)}
          </div>
          {/* Items */}
          {filtered.map(it=>(
            <div key={it.id} style={{display:"grid",gridTemplateColumns:"180px repeat(12,1fr)",gap:2,marginBottom:3,alignItems:"center"}}>
              <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,padding:"6px 4px",overflow:"hidden"}}>
                <span style={{width:6,height:6,borderRadius:"50%",background:CAT_COLORS[it.cat],flexShrink:0}}/>
                <span style={{fontWeight:500,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis",flex:1}}>{it.name}</span>
                <button onClick={()=>startEdit(it)} style={{background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:11,padding:2,flexShrink:0}}>✎</button>
                <button onClick={()=>deleteItem(it.id)} style={{background:"none",border:"none",color:"#64748b",cursor:"pointer",fontSize:11,padding:2,flexShrink:0}}>✕</button>
              </div>
              {Array.from({length:12}).map((_,mi)=>{
                const active = it.months.includes(mi);
                return (
                  <div key={mi} style={{
                    background: active ? CAT_BG[it.cat] : "transparent",
                    border: active ? `1px solid ${CAT_COLORS[it.cat]}44` : "1px solid transparent",
                    borderRadius:4, height:28, display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:10, color: active ? CAT_COLORS[it.cat] : "transparent", fontWeight:600
                  }}>
                    {active && (
                      <div style={{display:"flex",gap:2}}>
                        {it.team.map(t=><span key={t} style={{width:6,height:6,borderRadius:"50%",background:TEAM_COLORS[t]||"#94a3b8"}}/>)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12}}>
        {teamMembers.map(t=>{
          const total = heatmap[t].reduce((a,b)=>a+b,0);
          const peak = Math.max(...heatmap[t]);
          const peakM = MONTHS[heatmap[t].indexOf(peak)];
          const myItems = items.filter(it=>it.team.includes(t));
          return (
            <div key={t} style={{...s.card, borderTop:`3px solid ${TEAM_COLORS[t]}`}}>
              <div style={{fontSize:15,fontWeight:600,marginBottom:6}}>{t}</div>
              <div style={{fontSize:12,color:"#94a3b8",lineHeight:1.8}}>
                Проєктів: {myItems.length}<br/>
                Річне навантаження: {total}<br/>
                Пік: {peakM} ({peak})<br/>
                <div style={{marginTop:6,display:"flex",gap:1}}>
                  {heatmap[t].map((v,i)=>(
                    <div key={i} style={{flex:1,height:16,background:getIntBorder(v,maxEffort),borderRadius:2}} title={`${MONTHS[i]}: ${v}`}/>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
