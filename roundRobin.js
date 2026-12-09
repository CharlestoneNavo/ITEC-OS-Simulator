(function(){const OS=window.OS=window.OS||{};
OS.rr={name:'Round Robin',pickNext:s=>s.readyQ[0],shouldPreempt:s=>s.sliceUsed>=s.quantum&&s.readyQ.length>0};})();
