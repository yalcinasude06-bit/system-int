import type { DesignChoice } from "./Week13_DesignAndTest/designContent";
import type { TimeCase } from "./Week13_TimeArchitect/timeContent";

const terrain: number[][][] = [
  [[0,237],[80,237],[150,234],[206,247],[280,229],[355,244],[430,234],[560,237]],
  [[0,238],[95,238],[160,232],[205,215],[255,238],[315,222],[375,244],[560,237]],
  [[0,238],[130,238],[195,238],[245,238],[305,238],[375,238],[560,238]],
  [[0,247],[120,247],[185,229],[255,188],[325,158],[405,158],[465,196],[560,236]],
  [[0,242],[105,242],[165,226],[225,243],[292,193],[352,215],[420,232],[560,237]],
];
function heightAt(index: number, x: number) {
  const points = terrain[index] ?? terrain[0];
  for (let i = 1; i < points.length; i++) if (x <= points[i][0]) {
    const [x0,y0] = points[i-1], [x1,y1] = points[i];
    return y0 + (y1-y0) * (x-x0)/(x1-x0);
  }
  return points[points.length-1][1];
}

function Wheel({ x, y, r, tread = false, spinning = false }: { x:number;y:number;r:number;tread?:boolean;spinning?:boolean }) {
  return <g transform={`translate(${x} ${y})`}><g style={spinning?{transformBox:"fill-box",transformOrigin:"center",animation:"week13-spin .65s linear infinite"}:undefined}>
    <circle r={r} fill="#456077" stroke="#294456" strokeWidth="2"/><circle r={r*.65} fill="#bfd2db"/><circle r={r*.26} fill="#607e92"/>
    {Array.from({length:6},(_,i)=><line key={i} x1={Math.cos(i*Math.PI/3)*r*.36} y1={Math.sin(i*Math.PI/3)*r*.36} x2={Math.cos(i*Math.PI/3)*r*.61} y2={Math.sin(i*Math.PI/3)*r*.61} stroke="#68879a" strokeWidth="2"/>)}
    {tread&&Array.from({length:10},(_,i)=><line key={i} x1={Math.cos(i*Math.PI/5)*r*.87} y1={Math.sin(i*Math.PI/5)*r*.87} x2={Math.cos(i*Math.PI/5)*r*.99} y2={Math.sin(i*Math.PI/5)*r*.99} stroke="#9ab0b9" strokeWidth="2"/>)}
  </g></g>;
}

export function PartArt({ group, option }: {group:number;option:number}) {
  return <svg viewBox="0 0 80 48" aria-hidden="true" focusable="false">
    {group===0 ? option===2 ? <><rect x="6" y="11" width="68" height="26" rx="13" fill="#506b7c"/><rect x="11" y="16" width="58" height="16" rx="8" fill="#bed2db"/><Wheel x={22} y={24} r={9}/><Wheel x={40} y={24} r={9}/><Wheel x={58} y={24} r={9}/></> : <Wheel x={40} y={24} r={option===0?13:19} tread={option===1}/>
    : group===1 ? <><rect x="17" y="10" width="44" height="28" rx="6" fill={['#b9d8ea','#9ed9c5','#f3c988'][option]} stroke="#62869d" strokeWidth="2"/><rect x="61" y="17" width="10" height="14" rx="2" fill="#7d9aaa"/><rect x="9" y="17" width="8" height="14" rx="2" fill="#8ba8b7"/>{[0,1,2,3].map(i=><path key={i} d={`M${23+i*10} 16v16`} stroke="#6e96a8" strokeWidth="2"/>)}<path d="M30 7h18" stroke="#7897a6" strokeWidth="4"/></>
    : option===0 ? <><rect x="13" y="18" width="54" height="24" rx="5" fill="#f2c47c" stroke="#b08d52" strokeWidth="2"/><path d="M13 18h54M40 18v24" stroke="#b08d52" strokeWidth="2"/></>
    : option===1 ? <><rect x="11" y="9" width="58" height="34" rx="8" fill="#d6c8ed" stroke="#8d83b6" strokeWidth="2"/><rect x="20" y="15" width="40" height="21" rx="5" fill="#f2e4d1"/><path d="M15 13l5 6m45-6-5 6" stroke="#a99bcc" strokeWidth="2"/></>
    : <><rect x="11" y="8" width="58" height="35" rx="7" fill="#a3d5d7" stroke="#558f9b" strokeWidth="2"/><path d="M15 17h50M40 9v33" stroke="#e1f7f5" strokeWidth="3"/><path d="M70 3q-8 11 0 11q8 0 0-11" fill="#c9e9f6" stroke="#79a5c5"/></>}
  </svg>;
}

function Rover({choice,x,y,angle,moving}:{choice:DesignChoice;x:number;y:number;angle:number;moving:boolean}) {
  const wheel=choice[0],motor=choice[1],body=choice[2],r=[14,20,19][wheel];
  return <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <ellipse cy={r+3} rx="66" ry="8" fill="#597a8b" opacity=".15"/>
    {wheel===2&&<><rect x="-60" y="-11" width="120" height="36" rx="18" fill="#526c7c" stroke="#344c5e" strokeWidth="2"/><rect x="-53" y="-4" width="106" height="22" rx="11" fill="#bdcbd0"/></>}
    <path d="M-49 -9L-34 -29H27L44 -9" fill="none" stroke="#57788d" strokeWidth="7"/>
    <rect x="-63" y="-41" width="126" height="32" rx="10" fill={['#a8cced','#9fd5c4','#b2b7ec'][body]} stroke="#53778c" strokeWidth="2"/><rect x="-49" y="-39" width="92" height="8" rx="4" fill="#ffffff8b"/>
    <rect x="-25" y="-72" width="54" height="32" rx="9" fill="#d9e8f2" stroke="#6c91aa" strokeWidth="2"/><rect x="-18" y="-65" width="22" height="20" rx="5" fill="#709bb7"/><rect x="8" y="-65" width="15" height="20" rx="4" fill="#9ec4d6"/>
    <rect x="-60" y="-51" width="32" height="14" rx="4" fill="#f2c47c" stroke="#b08d52"/><path d="M-55 -51v-11h23v11" fill="none" stroke="#b08d52" strokeWidth="2"/>
    {body===1&&<><rect x="-64" y="-62" width="40" height="24" rx="6" fill="#d6c8ed" stroke="#8d83b6" strokeWidth="2"/><path d="M-59 -57h30m-30 8h30" stroke="#a99bcc" strokeWidth="2"/></>}
    {body===2&&<><rect x="-64" y="-66" width="42" height="30" rx="5" fill="#a3d5d7" stroke="#558f9b" strokeWidth="2"/><path d="M-60 -59h34m-17-5v23" stroke="#e1f7f5" strokeWidth="2"/></>}
    <rect x="38" y="-36" width="20" height="15" rx="4" fill={['#c5d9ed','#8dc9be','#e9bd77'][motor]} stroke="#648599"/><circle cx="58" cy="-26" r="5" fill="#fff0ad"/><circle cx="-60" cy="-26" r="4" fill="#e89a92"/>
    {wheel===2?<><Wheel x={-37} y={4} r={12} spinning={moving}/><Wheel x={0} y={4} r={12} spinning={moving}/><Wheel x={37} y={4} r={12} spinning={moving}/></>:<><Wheel x={-42} y={0} r={r} tread={wheel===1} spinning={moving}/><Wheel x={42} y={0} r={r} tread={wheel===1} spinning={moving}/></>}
  </g>;
}

export function VehicleArt({taskIndex,choice,progress=0,moving=false,failed=false,locale="tr"}:{taskIndex:number;choice:DesignChoice;progress?:number;moving?:boolean;failed?:boolean;locale?:"tr"|"en"}) {
  const points=terrain[taskIndex]??terrain[0],actual:DesignChoice=[Math.max(0,choice[0]),Math.max(0,choice[1]),Math.max(0,choice[2])];
  const x=80+Math.max(0,Math.min(1,progress))*431,y=heightAt(taskIndex,x)-[14,20,22][actual[0]],angle=Math.atan2(heightAt(taskIndex,x+3)-heightAt(taskIndex,x-3),6)*180/Math.PI;
  const path='M'+points.map(p=>p.join(' ')).join(' L');
  const palette=[['#f3d6a7','#f8ebd1'],['#b4c8d6','#dfeaf1'],['#a1b3c1','#d5e0e6'],['#b4cddf','#e4eef7'],['#b2cfc4','#e2f1e8']][taskIndex]??['#f3d6a7','#f8ebd1'];
  const flagY=heightAt(taskIndex,511);
  return <svg viewBox="0 0 560 300" role="img" aria-label={locale==="tr"?"Arazi üzerinde test edilen araç":"Vehicle being tested on terrain"}>
    <defs><linearGradient id="w13-sky" x2="0" y2="1"><stop stopColor="#e3f2ff"/><stop offset="1" stopColor="#f6fbff"/></linearGradient><linearGradient id="w13-ground" x2="0" y2="1"><stop stopColor={palette[0]}/><stop offset="1" stopColor={palette[1]}/></linearGradient></defs>
    <rect width="560" height="300" fill="url(#w13-sky)"/><circle cx="465" cy="50" r="25" fill="#ffe2a0"/>
    <path d="M0 169Q75 77 160 153Q230 82 340 159Q430 105 560 161V240H0Z" fill="#d6e6ed"/><path d="M0 194Q90 138 184 185Q260 137 340 190Q462 155 560 188V244H0Z" fill="#c7dfd6"/>
    <path d={`${path} L560 300 H0Z`} fill="url(#w13-ground)"/><path d={path} fill="none" stroke="#829fb0" strokeWidth="2"/>
    {Array.from({length:34},(_,i)=>{const xx=(i*83+17)%560;return <path key={i} d={`M${xx} ${heightAt(taskIndex,xx)+8+(i%3)*12}h${3+i%7}`} stroke="#809aa0" opacity=".35"/>})}
    {(taskIndex===1||taskIndex===4)&&[0,1,2,3].map(i=>{const xx=205+i*47,yy=heightAt(taskIndex,xx);return <path key={i} d={`M${xx-13} ${yy}l7 -12 12 -4 10 16Z`} fill="#b4c7d1" stroke="#8fa6b1"/>})}
    {taskIndex===2&&<path d="M0 246H560" stroke="#fff" strokeWidth="2" opacity=".7"/>}
    {taskIndex===4&&Array.from({length:15},(_,i)=><path key={i} d={`M${i*39} ${12+(i*47)%120}l-5 14`} stroke="#79a5c5" strokeWidth="2"/>)}
    <path d={`M511 ${flagY}V${flagY-86}`} stroke="#5b8299" strokeWidth="3"/><path d={`M511 ${flagY-86}l36 10-36 12Z`} fill="#65bd9d"/><text x="524" y={flagY-94} textAnchor="middle" fontSize="12" fontWeight="800" fill="#426078">{locale==="tr"?"HEDEF":"GOAL"}</text>
    {moving&&Array.from({length:5},(_,i)=><circle key={i} cx={x-65-i*10} cy={y+12+(i%2)*5} r={3+i%3} fill="#f9e3b6"/>)}
    <Rover choice={actual} x={x} y={y} angle={angle} moving={moving}/>
    {failed&&progress>0&&<><circle cx={x} cy={y-92} r="16" fill="#fff0e9" stroke="#ecaa9d" strokeWidth="2"/><text x={x} y={y-86} textAnchor="middle" fontWeight="800" fontSize="20" fill="#b44d43">!</text></>}
  </svg>;
}

export function ConstructionArt({caseData,time=0,actualStart,running=false,locale="tr"}:{caseData:TimeCase;time?:number;actualStart:number[];running?:boolean;locale?:"tr"|"en"}) {
  const fraction=caseData.durations.map((duration,i)=>Math.max(0,Math.min(1,(time-(actualStart[i]??Infinity))/duration)));
  const [foundation,walls,roof,electric,garden]=fraction;
  const hookX=310+(running?Math.sin(time*2)*42:0),hookY=112+(running?Math.sin(time*3)*15:0);
  return <svg viewBox="0 70 560 270" role="img" aria-label={locale==="tr"?"Aşamalı inşaat sahnesi":"Construction scene"}>
    <rect width="560" height="355" fill="#e7f4fb"/><circle cx="463" cy="105" r="27" fill="#ffe1a2"/><path d="M0 229Q78 155 175 225Q267 149 365 220Q455 168 560 227V355H0Z" fill="#d5e7e2"/><rect y="260" width="560" height="95" fill="#d9e9dd"/><path d="M0 318H560" stroke="#b9d0c5" strokeWidth="2"/>
    <rect x="133" y="281" width="300" height="35" rx="8" fill="#c7d4d4"/><path d="M150 309H420" stroke="#a2b9b7" strokeWidth="2"/>
    <rect x="41" y="284" width="55" height="15" rx="3" fill="#9fb7c7"/><path d="M64 284V103H470M64 103L110 76H174L213 103" fill="none" stroke="#d5a75c" strokeWidth="8"/><path d="M64 135l17 16-17 16 17 16-17 16 17 16-17 16 17 16-17 16" stroke="#b68f55" strokeWidth="3" fill="none"/><rect x="41" y="94" width="46" height="23" rx="5" fill="#f0c77b" stroke="#b88b4c"/><rect x="45" y="98" width="14" height="13" rx="3" fill="#c6dcea"/>
    <path d={`M${hookX} 104V${hookY+55}m0 0v8q-10 12-17 1`} fill="none" stroke="#7a8f9d" strokeWidth="2"/>
    {running&&fraction.some(value=>value>0&&value<1)&&<rect x={hookX-13} y={hookY+64} width="26" height="14" rx="3" fill="#c4d0c9" stroke="#8ba5a0"/>}
    {walls===0&&<g opacity=".65" stroke="#8cabb9" fill="none" strokeWidth="2"><path d="M176 272V181H394V272M159 181L284 134L411 181M269 272V235H305V272M200 221H239M334 221H373"/></g>}
    {foundation>0&&<rect x="157" y="274" width={Math.max(1,254*foundation)} height="20" rx="3" fill="#9eacb9" stroke="#798da1"/>}
    {walls>0&&<><rect x="176" y={272-91*walls} width="218" height={91*walls} rx="3" fill={caseData.color} stroke="#789fa0"/>{walls>.5&&<><rect x="269" y="234" width="36" height="38" rx="4" fill="#7b9cad"/><rect x="200" y="207" width="39" height="30" rx="3" fill="#d7eff9"/><rect x="334" y="207" width="39" height="30" rx="3" fill="#d7eff9"/></>}</>}
    {roof>0&&<path d={`M159 181L284 ${181-47*roof}L411 181Z`} fill="#d5a5a1" stroke="#9c7e7c" strokeWidth="2" opacity={.55+.45*roof}/>}
    {electric>0&&<><circle cx="220" cy="233" r="8" fill="#fff0a9"/><circle cx="354" cy="233" r="8" fill="#fff0a9"/></>}
    {garden>0&&<><rect x="140" y="315" width={280*garden} height="16" rx="5" fill="#8fc8ab"/>{Array.from({length:Math.floor(garden*5)},(_,i)=><g key={i}><path d={`M${155+i*59} 322v-17`} stroke="#648e76" strokeWidth="3"/><circle cx={155+i*59} cy="303" r="9" fill="#9bd5a7"/></g>)}</>}
    <circle cx={120+(running?Math.sin(time*3)*12:0)} cy="266" r="10" fill="#e7b18c"/><rect x="112" y="277" width="16" height="19" rx="4" fill="#86b9ac"/><path d="M117 296l-4 12m11-12 4 12" stroke="#56778b" strokeWidth="4"/>
    <rect x="452" y="281" width="66" height="25" rx="6" fill="#b7cce9" stroke="#839db8"/><rect x="488" y="268" width="28" height="18" rx="5" fill="#d9e9f4" stroke="#839db8"/><circle cx="466" cy="307" r="8" fill="#667d8b"/><circle cx="506" cy="307" r="8" fill="#667d8b"/>
  </svg>;
}
