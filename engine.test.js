global.window=global;global.localStorage=undefined;
for(const f of ['algorithms/fcfs','algorithms/roundRobin','simulation/kernel','simulation/engine'])require(require('path').join(__dirname,'..','src',f+'.js'));
const E=OS.engine;
for(const alg of ['FCFS','RR']){E.reset();E.state.algo=alg;let n=0;while(!E.done(E.state)&&n++<100)E.step(E.state);const s=E.state;
console.log(alg,'ticks',s.tick,'ctx',s.ctx,JSON.stringify(E.metrics(s)),s.gantt.map(x=>x==null?'-':x).join(''));
console.log(s.procs.map(p=>`P${p.pid}:fin${p.finish} rt${p.firstRun}`).join(' '));}
E.reset();E.state.algo='RR';for(let i=0;i<5;i++)E.step(E.state);const snap=JSON.stringify(E.state);for(let i=0;i<4;i++)E.step(E.state);E.rewind(5);console.log('rewind equal',JSON.stringify(E.state)===snap,E.hist.length);
OS.kernel.sys(E.state,'TerminateProcess',{pid:1});console.log(E.state.log.slice(-2).map(l=>l.res));
console.log(OS.kernel.sys(E.state,'IORequest',{pid:2}).msg,OS.kernel.sys(E.state,'JoinThread',{tid:5}).msg);
E.reset();let r=OS.kernel.sys(E.state,'EditProcess',{pid:'2',name:'Notes',burst:'6',ioAt:'2',ioDur:'1',ppid:'3'});console.log('edit',r.ok,r.msg,E.state.procs[1].remaining);
console.log(OS.kernel.sys(E.state,'EditProcess',{pid:3,ppid:4}).msg);E.step(E.state);console.log(OS.kernel.sys(E.state,'EditProcess',{pid:1,burst:9,name:'Web'}).msg,E.state.procs[0].burst,E.state.procs[0].name);
E.reset();console.log(OS.kernel.sys(E.state,'EditProcess',{pid:1,burst:2}).msg);let q=OS.kernel.sys(E.state,'EditProcess',{pid:1,burst:8,arrival:1});console.log(q.msg,E.state.procs[0].io,E.state.procs[1].ppid);
