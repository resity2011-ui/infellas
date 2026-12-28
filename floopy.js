// One continuous silhouette. Each spring retains velocity across interruptions.
function mountFloopy(host, box, signal, motion) {
  const style = box.querySelector(".mascot").style;
  const svg = `<svg viewBox="0 0 540 540" style="display:block;width:100%;height:auto;overflow:visible" aria-hidden="true">
  <defs>
    <linearGradient id="cream" x1=".4" y1=".25" x2=".56" y2="1">
      <stop stop-color="#fff8e9"/><stop offset=".48" stop-color="#fdf0d5"/><stop offset="1" stop-color="#91b8d1"/>
    </linearGradient>
    <linearGradient id="berry" x2="0" y2="1"><stop stop-color="#ec5260"/><stop offset="1" stop-color="#c1121f"/></linearGradient>
  </defs>
  <g id="flight">
    <ellipse cx="272" cy="293" rx="245" ry="68" transform="rotate(-21 272 293)" fill="none" stroke="var(--accent)" stroke-width="23"/>
    <path id="shell" fill="url(#cream)"/>
    <g id="expression" stroke="var(--ink)" stroke-width="15" stroke-linecap="round" fill="none">
      <path id="leftEye"/><path id="rightEye"/>
      <g stroke="none" fill="var(--ink)">
        <g id="irisL"><ellipse rx="16" ry="22"/></g>
        <g id="irisR"><ellipse rx="16" ry="22"/></g>
      </g>
      <g id="blush" stroke="none" fill="#ef8795">
        <ellipse cx="-84" cy="23" rx="17" ry="8"/><ellipse cx="84" cy="23" rx="17" ry="8"/>
      </g>
      <path id="mouth" stroke-linejoin="round" fill="var(--ink)"/>
      <path id="tongue" stroke="none" fill="#ff91aa"/>
    </g>
    <g id="hug">
      <path d="M0 76 C-18 59 -112 8 -80 -45 Q-49 -87 0 -39 Q49 -87 80 -45 C112 8 18 59 0 76" fill="url(#berry)" stroke="#780000" stroke-width="5"/>
      <path d="M-62 -23 Q-59 -36 -47 -37" fill="none" stroke="white" stroke-width="9" stroke-linecap="round"/>
    </g>
    <g fill="url(#cream)"><ellipse id="pawL" rx="46" ry="35"/><ellipse id="pawR" rx="46" ry="35"/></g>
    <path d="M43.27 380.8 A245 68 -21 0 0 500.73 205.2" fill="none" stroke="var(--accent)" stroke-width="23" stroke-linecap="round"/>
  </g>
  <g fill="var(--accent)" font-family="Manrope, sans-serif" font-weight="800">
    <text id="nap0">z</text><text id="nap1">z</text><text id="nap2">Z</text>
  </g></svg>`;
  let raf, last, nodes, current, start, nextBlink, active = false;
  let nextSmile = 0, smileEnd = 0;
  let spinStart = -Infinity;
  const springs = {};
  function step(now) {
    const dt = Math.min(.032, (now-last)/1000);
    last = now;
    function follow(key, target, speed=17) {
      const s = springs[key] ||= {x:0,v:0};
      const d = s.x-target, a = s.v+speed*d, decay = Math.exp(-speed*dt);
      s.x = target+(d+a*dt)*decay;
      s.v = (s.v-speed*a*dt)*decay;
      return s.x;
    }
    const mode = box.dataset.reaction || box.dataset.pose || "";
    if (mode !== current) { current=mode; start=now; if(mode==="spin") spinStart=now; }
    const t = (now-start)/1000, wave=mode==="wave", joy=mode==="joy", heart=mode==="heart";
    // Finish the roll even if the pointer returns mid-turn.
    const u=Math.min(1,(now-spinStart)/1550);
    const turn=360*u*u*(3-2*u)-22*Math.sin(2*Math.PI*u);
    const arc=Math.sin(Math.PI*u)**2;
    const nap=follow("nap",mode==="sleep"?1:0,mode==="sleep"?4:10);
    const breath=nap*Math.sin(now*.00185);
    const nod=follow("nod",mode==="nod" ? Math.sin(t*7)*Math.sin(Math.min(1,t/1.9)*Math.PI) : 0);
    const giggle=follow("giggle",mode==="giggle" ? 1 : 0,12);
    const bob=giggle*Math.sin(t*15);
    const jump = joy ? Math.max(0,1-((t-.48)/.30)**2) : 0;
    const dip = follow("dip",joy && (t<.16 || (t>.76 && t<.87)) ? 1 : 0,28);
    const rise = follow("rise",jump,33);
    const arms = follow("arms",joy && t>.14 && t<.86 ? 1 : 0,14);
    const hello = follow("hello",wave ? 1 : 0,15);
    const hug = follow("hug",heart ? 1 : 0,16);
    const paws = follow("paws",heart ? 1 : 0,12);
    const laugh = follow("laugh",joy && t>.11 && t<.98 ? 1 : wave ? .78 : giggle*(.78+.19*Math.sin(t*15)),16);
    const a = 105*arms+hello*(88+18*Math.sin(now*.016))-20*dip;
    const b = 126*arms-18*dip;
    const set = (id,k,v)=>nodes[id].setAttribute(k,v);
    const move = (id,v)=>set(id,"transform",v);
    move("flight",`translate(270 ${270-67*rise+17*dip-36*arc+24*nap+5*breath+11*nod-6*bob}) rotate(${-5*hello+4*rise+turn-10*nap+4*nod+2*bob}) scale(${1+.06*dip+.035*nap+.014*bob} ${1-.095*dip+.035*rise-.08*nap-.024*breath-.018*bob}) translate(-270 -270)`);
    set("shell","d",`M158 165 C218 165 207 86 288 86 C355 86 363 147 390 ${203-b*.42}
      C${425-20*arms} ${250-b} 466 ${244-b} 480 ${307-b}
      C501 ${405-b} 413 425 348 402 C271 378 255 492 174 473
      C95 455 139 372 72 ${315-a*.55} C-7 ${250-a} 29 ${161-a} 98 ${164-a}
      C125 ${164-a} 136 165 158 165Z`);

    const look=(axis)=>parseFloat(style.getPropertyValue("--look-"+axis))||0;
    const x=follow("x",mode==="star"?14:look("x")*3);
    const y=follow("y",mode==="star"?-16:look("y")*3);
    move("expression",`translate(${270+x} ${237+y-20*hug-8*rise+16*nap+8*nod}) rotate(${-10+8*arms})`);
    if(now>nextBlink+180) nextBlink=now+2400+Math.random()*3000;
    const blink=Math.max(0,1-Math.abs(now-nextBlink-90)/90);
    // Stay attentive between short, relaxed closed-eye smiles.
    if(now>nextSmile) {
      smileEnd=now+650+Math.random()*450;
      nextSmile=smileEnd+2800+Math.random()*2200;
    }
    const curious=mode ? !["sleep","heart","joy","giggle"].includes(mode) : now>smileEnd;
    const open=follow("open",curious?1:0,16);
    const glance=follow("glance",mode==="star"?5:mode==="peek"?(t<.84?-6:5):look("x"),19);
    set("blush","opacity",hug*.45+giggle*.32);
    const wink=follow("wink",(mode==="wink" || wave) && t>.12 && t<.65 ? 1 : 0);
    for(const side of [-1,1]) {
      const cx=side*62, w=side<0?wink:0;
      const eye=side<0?"leftEye":"rightEye";
      const aperture=open*(1-w);
      set(eye,"opacity",1-aperture);
      move(side<0?"irisL":"irisR",`translate(${cx+glance} ${y*.32}) scale(${aperture} ${aperture*(1-.94*blink)})`);
      set(eye,"d",`M${cx-18} ${4-12*w} Q${cx+33*w} ${(-26*(1-blink)*(1-w)+4*w)*(1-nap)+21*nap} ${cx+18-36*w} ${4+10*w}`);
    }
    const width=17+14*laugh-12*nap, depth=26+71*laugh-6*nap+3*breath;
    set("mouth","d",`M${-width} 12 Q0 ${depth} ${width} 12 Q0 ${26-10*laugh-18*nap} ${-width} 12Z`);
    move("tongue",`translate(0 ${18+24*laugh}) scale(${laugh})`);
    set("tongue","d","M-18 0 Q0 -15 18 0 Q0 17 -18 0");
    move("hug",`translate(270 ${313+32*(1-hug)}) scale(${hug*(1+.055*Math.sin(t*8)*hug)})`);
    for(const side of [-1,1]) move(side<0?"pawL":"pawR",`translate(${270+side*(141-64*paws)} ${306+17*paws}) rotate(${-side*32}) scale(${paws})`);
    for(let i=0;i<3;i++) {
      const phase=(Math.max(0,t)*.26+i/3)%1;
      const id="nap"+i;
      if(mode==="sleep") {
        move(id,`translate(${380+73*phase+9*Math.sin(phase*6)} ${185-143*phase}) rotate(${12-24*phase})`);
        set(id,"font-size",23+22*phase);
        nodes[id].style.fillOpacity=Math.sin(Math.PI*phase);
      }
      set(id,"opacity",nap);
    }
    if(active) raf=requestAnimationFrame(step);
  }
  return function sync(visible) {
    const run=visible && !motion.matches && !document.hidden && !signal.aborted;
    if(run===active && nodes) return;
    active=run;
    cancelAnimationFrame(raf);
    if(!run && (!visible || signal.aborted || document.hidden)) return;
    host.innerHTML=svg;
    nodes=Object.fromEntries([...host.querySelectorAll("[id]")].map(n=>[n.id,n]));
    nextBlink=(last=performance.now())+2200;
    nextSmile=last+3300;
    smileEnd=0;
    if(!active) {
      for(const key in springs) delete springs[key];
      springs.open={x:1,v:0};
      spinStart=-Infinity;
    }
    step(last);
  };
}
