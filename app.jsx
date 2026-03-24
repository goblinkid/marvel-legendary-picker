import { useState, useReducer } from "react";

const DEFAULT_DATA = {
  masterminds: ["Loki","Red Skull","Dr. Doom","Magneto","Carnage","Mysterio"],
  schemes: ["Midtown Bank Robbery","Invade the Daily Bugle News HQ","Splice Humans with Spider DNA","The Clone Saga","Weave a Web of Lies","Negative Zone Prison Breakout","Portals to the Dark Dimension","Replace Earth's Leaders with Killbots","Secret Invasion of the Skrull Shapeshifters","Super Hero Civil War","The Legacy Virus","Unleash the Power of the Cosmic Cube"],
  henchmen: ["Hand Ninjas","Doombot Legion","Savage Land Mutates","Sentinel"],
  villains: ["Hydra","Skrulls","Maximum Carnage","Sinister Six","Brotherhood","Enemies of Asgard","Masters of Evil","Radiation","Spider-Foes"],
  heroes: ["Spider-Man","Iron Man","Captain America","Hulk","Black Widow","Cyclops","Deadpool","Emma Frost","Gambit","Hawkeye","Nick Fury","Rogue","Storm","Thor","Wolverine","Black Cat","Moon Knight","Scarlet Spider","Spider-Woman","Symbiote Spider-Man"]
};

const CATEGORIES = ["masterminds","schemes","henchmen","villains","heroes"];
const LABELS = { masterminds:"Masterminds", schemes:"Schemes", henchmen:"Henchmen", villains:"Villain Groups", heroes:"Heroes" };
const HERO_COUNTS = [3,3,4,4,5];

const PALETTE = {
  masterminds: { accent:"#7F77DD", bg:"#EEEDFE", text:"#3C3489", border:"#AFA9EC" },
  schemes:      { accent:"#1D9E75", bg:"#E1F5EE", text:"#085041", border:"#5DCAA5" },
  henchmen:     { accent:"#D85A30", bg:"#FAECE7", text:"#712B13", border:"#F0997B" },
  villains:     { accent:"#D4537E", bg:"#FBEAF0", text:"#72243E", border:"#ED93B1" },
  heroes:       { accent:"#378ADD", bg:"#E6F1FB", text:"#0C447C", border:"#85B7EB" },
};

function shuffle(arr) {
  const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
function pick(arr,n){return shuffle(arr).slice(0,n);}

function initState() {
  try {
    const s = localStorage.getItem("legendary_v3");
    if(s){ const p=JSON.parse(s); return {...p, lists:DEFAULT_DATA}; }
  } catch(e){}
  return { lists:DEFAULT_DATA, games:[], tab:"setup", setup:null, editCat:null, editVal:"" };
}

function reducer(state, action) {
  let next;
  switch(action.type) {
    case "SET_TAB": next={...state,tab:action.tab}; break;
    case "RANDOMIZE": {
      const {players}=action;
      next={...state,tab:"setup",setup:{
        mastermind:pick(state.lists.masterminds,1)[0],
        scheme:pick(state.lists.schemes,1)[0],
        henchmen:pick(state.lists.henchmen,1)[0],
        villain:pick(state.lists.villains,1)[0],
        heroes:pick(state.lists.heroes,HERO_COUNTS[players-1]),
        players, heroCount:HERO_COUNTS[players-1]
      }};
      break;
    }
    case "REROLL": {
      const s={...state.setup};
      if(action.f==="mastermind") s.mastermind=pick(state.lists.masterminds,1)[0];
      else if(action.f==="scheme") s.scheme=pick(state.lists.schemes,1)[0];
      else if(action.f==="henchmen") s.henchmen=pick(state.lists.henchmen,1)[0];
      else if(action.f==="villain") s.villain=pick(state.lists.villains,1)[0];
      else if(action.f==="heroes") s.heroes=pick(state.lists.heroes,s.heroCount);
      next={...state,setup:s};
      break;
    }
    case "LOG": {
      const g={id:Date.now(),date:new Date().toLocaleDateString(),...state.setup,result:action.result};
      next={...state,games:[g,...state.games],tab:"history"};
      break;
    }
    case "DEL": next={...state,games:state.games.filter(g=>g.id!==action.id)}; break;
    case "OPEN_EDIT": next={...state,editCat:action.cat,editVal:state.lists[action.cat].join("\n")}; break;
    case "EDIT_VAL": next={...state,editVal:action.val}; break;
    case "SAVE_EDIT": {
      const items=state.editVal.split("\n").map(s=>s.trim()).filter(Boolean);
      next={...state,lists:{...state.lists,[state.editCat]:items},editCat:null,editVal:""};
      break;
    }
    case "CLOSE_EDIT": next={...state,editCat:null,editVal:""}; break;
    case "RESET_LIST": next={...state,lists:{...state.lists,[action.cat]:[...DEFAULT_DATA[action.cat]]}}; break;
    default: next=state;
  }
  try{localStorage.setItem("legendary_v3",JSON.stringify(next));}catch(e){}
  return next;
}

const ICONS = {
  masterminds: (c) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1L10 6H15L11 9.5L12.5 15L8 12L3.5 15L5 9.5L1 6H6L8 1Z" fill={c}/></svg>
  ),
  schemes: (c) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="2" stroke={c} strokeWidth="1.5"/><path d="M5 8h6M8 5v6" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>
  ),
  henchmen: (c) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5" r="3" stroke={c} strokeWidth="1.5"/><path d="M2 14c0-3.314 2.686-5 6-5s6 1.686 6 5" stroke={c} strokeWidth="1.5" strokeLinecap="round"/></svg>
  ),
  villains: (c) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2L3 5v4c0 3 2.5 4.8 5 5 2.5-.2 5-2 5-5V5L8 2z" stroke={c} strokeWidth="1.5" strokeLinejoin="round"/></svg>
  ),
  heroes: (c) => (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 2l1.5 4.5H14L10.5 9l1.5 4.5L8 11l-4 2.5L5.5 9 2 6.5h4.5L8 2z" stroke={c} strokeWidth="1.3" strokeLinejoin="round"/></svg>
  ),
};

function SetupCard({cat, label, items, onReroll}) {
  const p = PALETTE[cat];
  const isArr = Array.isArray(items);
  return (
    <div style={{background:"var(--color-background-primary)",border:`1px solid ${p.border}`,borderRadius:12,overflow:"hidden",marginBottom:8}}>
      <div style={{background:p.bg,padding:"8px 14px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:7}}>
          {ICONS[cat](p.accent)}
          <span style={{fontSize:12,fontWeight:500,letterSpacing:"0.04em",color:p.text,textTransform:"uppercase"}}>{label}</span>
        </div>
        <button onClick={onReroll} title="Reroll" style={{background:"none",border:`0.5px solid ${p.border}`,borderRadius:6,padding:"2px 8px",fontSize:12,cursor:"pointer",color:p.text,display:"flex",alignItems:"center",gap:4}}>
          <span style={{fontSize:14}}>↻</span> reroll
        </button>
      </div>
      <div style={{padding:"10px 14px",display:"flex",flexWrap:"wrap",gap:6}}>
        {(isArr ? items : [items]).map((item,i)=>(
          <span key={i} style={{fontSize:14,fontWeight:500,color:p.text,background:p.bg,border:`0.5px solid ${p.border}`,borderRadius:20,padding:"3px 12px"}}>{item}</span>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, null, initState);
  const [players, setPlayers] = useState(2);
  const {tab, setup, games, editCat, editVal, lists} = state;
  const wins = games.filter(g=>g.result==="win").length;
  const losses = games.filter(g=>g.result==="loss").length;

  return (
    <div style={{fontFamily:"var(--font-sans)",padding:"1rem 1rem 2rem",maxWidth:680,margin:"0 auto"}}>

      {editCat && (
        <div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.4)",zIndex:100,display:"flex",alignItems:"center",justifyContent:"center",minHeight:500}}>
          <div style={{background:"var(--color-background-primary)",borderRadius:14,border:"0.5px solid var(--color-border-secondary)",padding:"1.5rem",width:"min(460px,90vw)",display:"flex",flexDirection:"column",gap:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <span style={{fontWeight:500,fontSize:16}}>{LABELS[editCat]}</span>
              <button onClick={()=>dispatch({type:"CLOSE_EDIT"})} style={{background:"none",border:"none",cursor:"pointer",fontSize:18,color:"var(--color-text-secondary)"}}>✕</button>
            </div>
            <p style={{fontSize:13,color:"var(--color-text-secondary)",margin:0}}>One entry per line.</p>
            <textarea value={editVal} onChange={e=>dispatch({type:"EDIT_VAL",val:e.target.value})}
              style={{minHeight:220,fontFamily:"var(--font-sans)",fontSize:14,padding:"8px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",resize:"vertical",color:"var(--color-text-primary)",background:"var(--color-background-secondary)"}}/>
            <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
              <button onClick={()=>dispatch({type:"RESET_LIST",cat:editCat})} style={{fontSize:13,padding:"6px 12px"}}>Reset defaults</button>
              <button onClick={()=>dispatch({type:"SAVE_EDIT"})} style={{fontSize:13,padding:"6px 16px",background:"#E6F1FB",color:"#0C447C",border:"0.5px solid #85B7EB",borderRadius:8,cursor:"pointer"}}>Save</button>
            </div>
          </div>
        </div>
      )}

      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.5rem",flexWrap:"wrap",gap:8}}>
        <div>
          <div style={{fontWeight:500,fontSize:19,color:"var(--color-text-primary)"}}>Marvel Legendary</div>
          <div style={{fontSize:12,color:"var(--color-text-secondary)",marginTop:1}}>Game tracker &amp; randomizer</div>
        </div>
        <div style={{display:"flex",gap:6,background:"var(--color-background-secondary)",borderRadius:10,padding:4,border:"0.5px solid var(--color-border-tertiary)"}}>
          {["setup","history","lists"].map(t=>(
            <button key={t} onClick={()=>dispatch({type:"SET_TAB",tab:t})}
              style={{padding:"6px 14px",fontSize:13,fontWeight:tab===t?500:400,borderRadius:7,border:"none",background:tab===t?"var(--color-background-primary)":"transparent",cursor:"pointer",color:"var(--color-text-primary)",boxShadow:tab===t?"0 0 0 0.5px var(--color-border-secondary)":"none"}}>
              {t==="setup"?"Setup":t==="history"?"History":"Lists"}
            </button>
          ))}
        </div>
      </div>

      {tab==="setup" && (
        <div>
          {!setup ? (
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"1.5rem",padding:"3rem 0"}}>
              <div style={{textAlign:"center"}}>
                <div style={{fontSize:15,fontWeight:500,color:"var(--color-text-primary)",marginBottom:4}}>Ready to play?</div>
                <div style={{fontSize:13,color:"var(--color-text-secondary)"}}>Select your player count and randomize a setup.</div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{fontSize:13,color:"var(--color-text-secondary)",marginRight:4}}>Players</span>
                {[1,2,3,4,5].map(n=>(
                  <button key={n} onClick={()=>setPlayers(n)} style={{width:38,height:38,borderRadius:"50%",border:players===n?"1.5px solid #7F77DD":"0.5px solid var(--color-border-secondary)",fontWeight:players===n?500:400,background:players===n?"#EEEDFE":"var(--color-background-primary)",cursor:"pointer",fontSize:15,color:players===n?"#3C3489":"var(--color-text-primary)"}}>{n}</button>
                ))}
              </div>
              <button onClick={()=>dispatch({type:"RANDOMIZE",players})}
                style={{padding:"11px 36px",fontSize:15,fontWeight:500,borderRadius:10,border:"1px solid #AFA9EC",background:"#EEEDFE",color:"#3C3489",cursor:"pointer",letterSpacing:"0.01em"}}>
                Randomize setup
              </button>
            </div>
          ) : (
            <div>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <span style={{fontSize:13,color:"var(--color-text-secondary)"}}>{setup.players} player{setup.players>1?"s":""} · {setup.heroCount} heroes</span>
                <button onClick={()=>dispatch({type:"RANDOMIZE",players:setup.players})} style={{fontSize:13,padding:"5px 12px",cursor:"pointer",borderRadius:8}}>Randomize all ↻</button>
              </div>
              <SetupCard cat="masterminds" label="Mastermind" items={setup.mastermind} onReroll={()=>dispatch({type:"REROLL",f:"mastermind"})}/>
              <SetupCard cat="schemes" label="Scheme" items={setup.scheme} onReroll={()=>dispatch({type:"REROLL",f:"scheme"})}/>
              <SetupCard cat="henchmen" label="Henchmen" items={setup.henchmen} onReroll={()=>dispatch({type:"REROLL",f:"henchmen"})}/>
              <SetupCard cat="villains" label="Villain Group" items={setup.villain} onReroll={()=>dispatch({type:"REROLL",f:"villain"})}/>
              <SetupCard cat="heroes" label="Heroes" items={setup.heroes} onReroll={()=>dispatch({type:"REROLL",f:"heroes"})}/>
              <div style={{display:"flex",gap:10,marginTop:16,justifyContent:"flex-end"}}>
                <button onClick={()=>dispatch({type:"LOG",result:"loss"})}
                  style={{padding:"9px 28px",fontSize:14,fontWeight:500,borderRadius:9,border:"1px solid #F0997B",color:"#712B13",cursor:"pointer",background:"#FAECE7"}}>
                  Log loss
                </button>
                <button onClick={()=>dispatch({type:"LOG",result:"win"})}
                  style={{padding:"9px 28px",fontSize:14,fontWeight:500,borderRadius:9,border:"1px solid #5DCAA5",color:"#085041",cursor:"pointer",background:"#E1F5EE"}}>
                  Log win
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {tab==="history" && (
        <div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:"1.25rem"}}>
            {[["Total",games.length,"#7F77DD","#EEEDFE","#3C3489"],["Wins",wins,"#1D9E75","#E1F5EE","#085041"],["Losses",losses,"#D85A30","#FAECE7","#712B13"]].map(([lbl,val,ac,bg,tc])=>(
              <div key={lbl} style={{background:bg,borderRadius:10,padding:"14px 12px",textAlign:"center",border:`0.5px solid ${ac}33`}}>
                <div style={{fontSize:11,fontWeight:500,letterSpacing:"0.05em",textTransform:"uppercase",color:ac,marginBottom:6}}>{lbl}</div>
                <div style={{fontSize:28,fontWeight:500,color:tc}}>{val}</div>
              </div>
            ))}
          </div>
          {wins+losses>0 && (
            <div style={{background:"var(--color-background-secondary)",borderRadius:8,padding:"8px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
              <div style={{flex:1,height:6,borderRadius:3,background:"#FAECE7",overflow:"hidden"}}>
                <div style={{height:"100%",width:`${Math.round(wins/(wins+losses)*100)}%`,background:"#1D9E75",borderRadius:3}}/>
              </div>
              <span style={{fontSize:12,color:"var(--color-text-secondary)",minWidth:60,textAlign:"right"}}>{Math.round(wins/(wins+losses)*100)}% win rate</span>
            </div>
          )}
          {games.length===0 && <p style={{color:"var(--color-text-secondary)",textAlign:"center",padding:"2rem 0",fontSize:14}}>No games logged yet. Set up a game to get started.</p>}
          {games.map(g=>(
            <div key={g.id} style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"12px 14px",marginBottom:8}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:7}}>
                    <span style={{fontSize:12,fontWeight:500,padding:"2px 10px",borderRadius:20,background:g.result==="win"?"#E1F5EE":"#FAECE7",color:g.result==="win"?"#085041":"#712B13",border:`0.5px solid ${g.result==="win"?"#5DCAA5":"#F0997B"}`}}>{g.result==="win"?"Victory":"Defeat"}</span>
                    <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>{g.date} · {g.players}p</span>
                  </div>
                  <div style={{fontSize:14,marginBottom:5}}>
                    <span style={{color:"#3C3489",fontWeight:500}}>{g.mastermind}</span>
                    <span style={{color:"var(--color-text-tertiary)",margin:"0 6px"}}>·</span>
                    <span style={{color:"#085041"}}>{g.scheme}</span>
                  </div>
                  <div style={{fontSize:12,color:"var(--color-text-secondary)",marginBottom:3}}>
                    <span style={{color:"#72243E",fontWeight:500}}>Villain: </span>{g.villain}
                    <span style={{color:"var(--color-text-tertiary)",margin:"0 6px"}}>·</span>
                    <span style={{color:"#712B13",fontWeight:500}}>Henchmen: </span>{g.henchmen}
                  </div>
                  <div style={{fontSize:12,color:"var(--color-text-secondary)"}}>
                    <span style={{color:"#0C447C",fontWeight:500}}>Heroes: </span>{(g.heroes||[]).join(", ")}
                  </div>
                </div>
                <button onClick={()=>dispatch({type:"DEL",id:g.id})} style={{background:"none",border:"none",cursor:"pointer",fontSize:15,color:"var(--color-text-tertiary)",padding:"0 0 0 10px",flexShrink:0}}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab==="lists" && (
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          <p style={{fontSize:13,color:"var(--color-text-secondary)",margin:"0 0 8px"}}>Edit the card pools used for randomization.</p>
          {CATEGORIES.map(cat=>{
            const p=PALETTE[cat];
            return (
              <div key={cat} style={{background:"var(--color-background-primary)",border:`0.5px solid ${p.border}`,borderRadius:12,padding:"12px 14px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <div style={{width:32,height:32,borderRadius:8,background:p.bg,display:"flex",alignItems:"center",justifyContent:"center"}}>
                    {ICONS[cat](p.accent)}
                  </div>
                  <div>
                    <div style={{fontWeight:500,fontSize:14,color:p.text}}>{LABELS[cat]}</div>
                    <div style={{fontSize:12,color:"var(--color-text-secondary)",marginTop:1}}>{lists[cat].length} entries</div>
                  </div>
                </div>
                <button onClick={()=>dispatch({type:"OPEN_EDIT",cat})} style={{fontSize:13,padding:"5px 14px",cursor:"pointer",borderRadius:7,border:`0.5px solid ${p.border}`,color:p.text,background:p.bg}}>Edit</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}