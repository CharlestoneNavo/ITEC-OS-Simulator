# ITEC OS Simulator
A scenario-driven mini operating system simulator: **Kernel, Processes, Threads and CPU Scheduling (FCFS + Round Robin)**, with Dual View, a "Why?" explainer and a Time Machine. All simulation logic is original code.

## Tech stack
Plain HTML, CSS and JavaScript. No build step and no dependencies, so it also runs by double-clicking `index.html`.

## Run
- Easiest: open `index.html` in a browser.
- Or: `npm start` (serves the folder with `npx serve`), then open the printed URL.
- Engine check (Node 16+): `npm test`

## Features
- **Dashboard**: process counts per state, threads, CPU utilization, average waiting / turnaround / response time, live Gantt chart, ready queue, running process, context-switch counter, per-process execution timeline, algorithm and quantum selector.
- **Processes**: PCB (PID, state, arrival, burst, remaining, registers), 5-state life cycle (New, Ready, Running, Waiting, Terminated), parent-child tree, CPU and I/O bursts, create / edit / terminate / inspect.
- **Threads**: TCB, several threads per process, create and join, shared (memory, heap, open files) vs private (registers, stack, state) resources.
- **Kernel & Logs**: User/Kernel mode indicator and six system calls (CreateProcess, TerminateProcess, CreateThread, JoinThread, IORequest, Yield) that change the real simulation state, with a timestamped log.
- **Scenario & Story**: Jeepney Terminal comparison cards (one scenario).
- **Dual View**: one button switches OS View / Story View on the same simulation state.
- **Why? explainer**: click a Gantt cell, a queue item, a state badge or a kernel log row.
- **Time Machine**: a full snapshot is stored every tick. Rewinding restores processes, threads, ready queue, running process, logs, counters and metrics, then you can replay.
- Dark mode, input validation, reset to the original sample data.

## Scheduling
- **FCFS**: non-preemptive. The process at the head of the Ready queue runs until it finishes or goes to I/O.
- **Round Robin**: preemptive. Each process runs for at most the time quantum, then goes to the back of the queue if others wait.
- Waiting time = turnaround − CPU burst − I/O time. Turnaround = finish − arrival. Response = first run − arrival.

## Structure
```
ITEC-OS-Simulator/
├── index.html
├── package.json
├── public/logo.svg
├── src/
│   ├── algorithms/ fcfs.js, roundRobin.js
│   ├── simulation/ kernel.js (system calls, process + thread management), engine.js (tick loop, metrics, Time Machine)
│   ├── ui/app.js
│   └── styles/main.css
└── tests/engine.test.js
```
