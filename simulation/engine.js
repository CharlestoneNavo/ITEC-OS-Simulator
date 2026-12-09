(function(){const OS=window.OS=window.OS||{},K=OS.kernel,E=OS.engine={};
const SAMPLE=[{name:'Browser',arrival:0,burst:5,ioAt:2,ioDur:3},{name:'Editor',arrival:1,burst:4,ppid:1},{name:'Compiler',arrival:2,burst:6,ioAt:3,ioDur:2},{name:'Music',arrival:4,burst:3,ppid:3}];
const algo=s=>s.algo==='FCFS'?OS.fcfs:OS.rr;E.algo=algo;
E.fresh=()=>{const s={tick:0,algo:'RR',quantum:2,procs:[],threads:[],readyQ:[],running:null,lastRun:null,sliceUsed:0,gantt:[],log:[],ctx:0,mode:'User',nextPid:1,nextTid:1,why:{}};
 SAMPLE.forEach(p=>K.sys(s,'CreateProcess',p));[[1,'render',3],[1,'network',2],[3,'lexer',2]].forEach(([pid,name,work])=>K.sys(s,'CreateThread',{pid,name,work}));s.mode='User';return s;};
E.commit=()=>{E.hist[E.state.tick]=JSON.stringify(E.state);};
E.reset=()=>{E.state=E.fresh();E.hist=[];E.commit();};
E.rewind=t=>{if(!E.hist[t])return false;E.state=JSON.parse(E.hist[t]);E.hist.length=t+1;return true;};
E.done=s=>!s.procs.some(p=>p.state!=='Terminated');
E.step=s=>{const t=s.tick,A=algo(s),P=id=>K.P(s,id),msgs=[];s.mode='User';
 s.procs.filter(p=>p.state==='Waiting'&&p.ioLeft>0).forEach(p=>{if(--p.ioLeft<=0){p.state='Ready';s.readyQ.push(p.pid);K.event(s,'IODone','P'+p.pid,'Waiting → Ready',`P${p.pid}'s I/O finished, so it rejoined the back of the Ready queue.`);}});
 s.procs.filter(p=>p.state==='New'&&p.arrival<=t).forEach(p=>{p.state='Ready';s.readyQ.push(p.pid);s.threads.filter(x=>x.pid===p.pid&&x.state==='New').forEach(x=>x.state='Ready');K.event(s,'Admit','P'+p.pid,'New → Ready',`P${p.pid} arrived at t=${p.arrival}, so the kernel put it in the Ready queue.`);});
 if(s.running!=null&&A.shouldPreempt(s)){const p=P(s.running);p.state='Ready';s.readyQ.push(p.pid);s.running=null;
  const m=`P${p.pid} used its full quantum of ${s.quantum} ticks and other processes are waiting, so it was moved to the back of the Ready queue.`;msgs.push(m);K.event(s,'Preempt','P'+p.pid,'Running → Ready (quantum expired)',m);}
 if(s.running==null&&s.readyQ.length){const pid=A.pickNext(s);s.readyQ.shift();const p=P(pid);p.state='Running';s.running=pid;s.sliceUsed=0;if(p.firstRun==null)p.firstRun=t;
  let sw='';if(s.lastRun!=null&&s.lastRun!==pid){s.ctx++;sw=` The CPU switched from P${s.lastRun} to P${pid} (context switch #${s.ctx}).`;}
  const m=`${A.name} chose P${pid} (${p.name}) because it was at the head of the Ready queue, the process that has waited longest.${s.algo==='RR'?` It may run up to ${s.quantum} ticks.`:' It will run until it finishes or waits for I/O.'}${sw}`;msgs.push(m);K.event(s,'Dispatch','P'+pid,'Ready → Running'+(sw?' (context switch)':''),m);}
 if(s.running!=null){const p=P(s.running);p.remaining--;s.sliceUsed++;p.regs.PC+=4;p.regs.AX=p.burst-p.remaining;s.lastRun=p.pid;s.gantt.push(p.pid);
  const ws=s.threads.filter(x=>x.pid===p.pid&&x.name!=='main'&&(x.state==='Ready'||x.state==='Running'));s.threads.forEach(x=>{if(x.pid===p.pid&&x.state==='Running')x.state='Ready';});
  const th=ws.length?ws[t%ws.length]:s.threads.find(x=>x.pid===p.pid&&x.name==='main'&&x.state==='Ready');
  if(th){th.state='Running';th.regs.PC+=4;if(th.name!=='main'&&--th.left<=0){th.state='Terminated';K.event(s,'ThreadExit','T'+th.tid,'Running → Terminated',`T${th.tid} finished its work.`);K.wake(s,th.tid);}}
  if(!msgs.length)msgs.push(s.algo==='RR'?`P${p.pid} keeps the CPU: it has used ${s.sliceUsed} of ${s.quantum} quantum ticks.`:`P${p.pid} keeps the CPU: FCFS is non-preemptive, so nothing can interrupt it.`);
  const done=p.burst-p.remaining;
  if(p.remaining===0){K.finish(s,p,t+1);const m=`P${p.pid} completed all ${p.burst} CPU units, so the kernel terminated it (turnaround ${t+1-p.arrival}).`;msgs.push(m);K.event(s,'Terminate','P'+p.pid,'Running → Terminated',m);}
  else if(p.io&&!p.ioDone&&done===p.io.at){p.ioDone=true;p.state='Waiting';p.ioLeft=p.io.dur+1;s.running=null;const m=`P${p.pid} reached its I/O burst after ${done} CPU units, so it moved to Waiting for ${p.io.dur} ticks and freed the CPU.`;msgs.push(m);K.event(s,'Block','P'+p.pid,'Running → Waiting (I/O)',m);}
 }else{s.gantt.push(null);msgs.push('CPU is idle: no process is Ready (not arrived yet, or all are waiting for I/O).');}
 s.why[t]=msgs.join(' ');s.threads.forEach(x=>{if(x.state==='Running'&&x.pid!==s.running)x.state='Ready';});
 s.tick++;E.commit();};
E.metrics=s=>{const d=s.procs.filter(p=>p.state==='Terminated'&&!p.killed),av=f=>d.length?(d.reduce((a,p)=>a+f(p),0)/d.length).toFixed(2):'—';
 return{wt:av(E.wait),tat:av(p=>p.finish-p.arrival),rt:av(p=>p.firstRun-p.arrival),n:d.length};};
E.wait=p=>p.finish-p.arrival-p.burst-(p.io?p.io.dur:0);
E.util=s=>s.gantt.length?Math.round(100*s.gantt.filter(x=>x!=null).length/s.gantt.length):0;
E.reset();
})();
