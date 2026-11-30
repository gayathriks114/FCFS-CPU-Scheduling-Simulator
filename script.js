/**
 * ============================================================================
 * FCFS CPU Scheduling Simulator Using Queue Data Structure
 * Data Structures & Applications (DSA) Capstone Project
 * ============================================================================
 * 
 * CORE ARCHITECTURE:
 * 1. ProcessQueue: Hand-crafted FIFO Queue Data Structure (Array backing store with
 *    explicit Front and Rear pointers - O(1) Enqueue, Dequeue, Peek, IsEmpty).
 * 2. Process Pool Management: Input validation, duplicate prevention, registration.
 * 3. FCFS Scheduling Engine: True queue-driven CPU dispatching and idle gap handling.
 * 4. Step-by-Step Simulation: Visualizing Enqueue at REAR and Dequeue at FRONT in real time.
 * 5. Gantt Chart & Analytical Results Generation.
 */

'use strict';

/* --------------------------------------------------------------------------
   1. Custom FIFO Queue Data Structure Implementation
   -------------------------------------------------------------------------- */
/**
 * Custom Queue implementation satisfying DSA Capstone project requirements.
 * Avoids high-level built-in queue libraries or array shift (O(N)).
 * Uses pointer manipulation for strict O(1) performance.
 */
class ProcessQueue {
  constructor() {
    this.items = [];      // Array buffer
    this.frontIndex = 0;  // Points to the front element to be dequeued
    this.rearIndex = 0;   // Points to the next available slot at the rear
  }

  /**
   * 1. Enqueue: Adds a new process to the rear of the queue.
   * Time Complexity: O(1)
   */
  enqueue(process) {
    this.items[this.rearIndex] = process;
    this.rearIndex++;
    return true;
  }

  /**
   * 2. Dequeue: Removes and returns the process from the front.
   * Time Complexity: O(1)
   */
  dequeue() {
    if (this.isEmpty()) {
      return null;
    }
    const process = this.items[this.frontIndex];
    delete this.items[this.frontIndex]; // Clear reference for memory hygiene
    this.frontIndex++;

    // Reset pointers when queue empties to prevent unbounded array expansion
    if (this.isEmpty()) {
      this.items = [];
      this.frontIndex = 0;
      this.rearIndex = 0;
    }

    return process;
  }

  /**
   * 3. Peek: Inspects the process at the front without removing it.
   * Time Complexity: O(1)
   */
  peek() {
    if (this.isEmpty()) {
      return null;
    }
    return this.items[this.frontIndex];
  }

  /**
   * 4. IsEmpty: Checks if the queue is empty.
   * Time Complexity: O(1)
   */
  isEmpty() {
    return this.frontIndex >= this.rearIndex;
  }

  /**
   * 5. Display: Returns a clean array of active processes from front to rear.
   */
  display() {
    const activeProcesses = [];
    for (let i = this.frontIndex; i < this.rearIndex; i++) {
      if (this.items[i] !== undefined) {
        activeProcesses.push(this.items[i]);
      }
    }
    return activeProcesses;
  }

  /**
   * Current size of the queue.
   */
  size() {
    return this.rearIndex - this.frontIndex;
  }

  /**
   * Clears the entire queue.
   */
  clear() {
    this.items = [];
    this.frontIndex = 0;
    this.rearIndex = 0;
  }
}

/* --------------------------------------------------------------------------
   2. Global State Store
   -------------------------------------------------------------------------- */
const state = {
  // Registered processes in the job pool: [{ pid, arrivalTime, burstTime, originalOrder, color }]
  processes: [],
  // Scheduled output after FCFS algorithm: [{ pid, at, bt, st, ct, tat, wt, color }]
  scheduledResults: [],
  // Timeline blocks for Gantt chart (processes + idle intervals)
  ganttBlocks: [],
  // Queue instance for live simulation
  liveQueue: new ProcessQueue(),
  // Step-by-step simulation state
  sim: {
    isRunning: false,
    timer: null,
    currentTime: 0,
    maxTime: 0,
    jobIndex: 0, // Points to next job waiting to arrive
    currentProcess: null,
    remainingBurst: 0,
    history: []
  }
};

// Vibrant color palette for Gantt chart blocks
const PROCESS_COLORS = [
  '#10b981', // Emerald
  '#0284c7', // Sky Blue
  '#6366f1', // Indigo
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#8b5cf6', // Purple
  '#14b8a6', // Teal
  '#f97316'  // Orange
];

/* --------------------------------------------------------------------------
   3. DOM Elements Cache
   -------------------------------------------------------------------------- */
const DOM = {
  // Input Form
  processForm: document.getElementById('process-form'),
  inputPid: document.getElementById('input-pid'),
  inputAt: document.getElementById('input-at'),
  inputBt: document.getElementById('input-bt'),
  btnAddProcess: document.getElementById('btn-add-process'),
  btnLoadSample: document.getElementById('btn-load-sample'),
  btnLoadIdleSample: document.getElementById('btn-load-idle-sample'),
  btnClearAll: document.getElementById('btn-clear-all'),
  btnStartSchedule: document.getElementById('btn-start-schedule'),
  btnStepSim: document.getElementById('btn-step-sim'),

  // Process Pool
  poolCountBadge: document.getElementById('pool-count-badge'),
  poolEmptyState: document.getElementById('pool-empty-state'),
  poolItemsWrapper: document.getElementById('pool-items-wrapper'),

  // Visual Queue & Diagnostics
  queueStateText: document.getElementById('queue-state-text'),
  diagFront: document.getElementById('diag-front'),
  diagRear: document.getElementById('diag-rear'),
  diagSize: document.getElementById('diag-size'),
  diagPeek: document.getElementById('diag-peek'),
  diagLastOp: document.getElementById('diag-last-op'),
  visualQueueTrack: document.getElementById('visual-queue-track'),

  // Sim Controls
  simClockDisplay: document.getElementById('sim-clock-display'),
  simCpuState: document.getElementById('sim-cpu-state'),
  simCpuBox: document.getElementById('sim-cpu-box'),
  btnStepNext: document.getElementById('btn-step-next'),
  btnStepAuto: document.getElementById('btn-step-auto'),
  btnAutoText: document.getElementById('btn-auto-text'),
  btnStepReset: document.getElementById('btn-step-reset'),

  // Gantt Chart
  ganttTrack: document.getElementById('gantt-track'),
  ganttAxis: document.getElementById('gantt-axis'),
  ganttLegend: document.getElementById('gantt-legend'),
  ganttTotalSpan: document.getElementById('gantt-total-span'),

  // Results Table
  resultsTbody: document.getElementById('results-tbody'),
  resultsTfoot: document.getElementById('results-tfoot'),
  footAvgTat: document.getElementById('foot-avg-tat'),
  footAvgWt: document.getElementById('foot-avg-wt'),
  btnExportCsv: document.getElementById('btn-export-csv'),
  btnPrint: document.getElementById('btn-print'),

  // Summary KPIs
  kpiAvgWt: document.getElementById('kpi-avg-wt'),
  kpiAvgTat: document.getElementById('kpi-avg-tat'),
  kpiBusyTime: document.getElementById('kpi-busy-time'),
  kpiIdleTime: document.getElementById('kpi-idle-time'),
  kpiUtilization: document.getElementById('kpi-utilization'),

  // Toast Container
  toastContainer: document.getElementById('toast-container')
};

/* --------------------------------------------------------------------------
   4. Toast Notification Utility
   -------------------------------------------------------------------------- */
function showToast(message, type = 'info', title = '') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️'
  };

  const titles = {
    success: title || 'Success',
    error: title || 'Error',
    warning: title || 'Validation Alert',
    info: title || 'Info'
  };

  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.info}</span>
    <div class="toast-content">
      <strong>${titles[type]}</strong>
      <span>${escapeHtml(message)}</span>
    </div>
    <button class="toast-close" aria-label="Close">&times;</button>
  `;

  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 250);
  });

  DOM.toastContainer.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.opacity = '0';
      setTimeout(() => toast.remove(), 250);
    }
  }, 4000);
}

function escapeHtml(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/[&<>'"]/g, tag => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[tag] || tag));
}

/* --------------------------------------------------------------------------
   5. Input Validation & Process Pool Management
   -------------------------------------------------------------------------- */
function suggestNextPid() {
  let counter = 1;
  const existingPids = new Set(state.processes.map(p => p.pid.toUpperCase()));
  while (existingPids.has(`P${counter}`)) {
    counter++;
  }
  DOM.inputPid.value = `P${counter}`;
}

function validateProcessInputs(pid, arrivalTime, burstTime) {
  // Check empty
  if (!pid || pid.trim() === '') {
    showToast('Process ID cannot be empty. Please enter an identifier like P1.', 'error');
    return false;
  }

  // Check duplicate Process ID
  const cleanPid = pid.trim().toUpperCase();
  const exists = state.processes.some(p => p.pid.toUpperCase() === cleanPid);
  if (exists) {
    showToast(`Process ID "${cleanPid}" already exists! Duplicate Process IDs are not allowed.`, 'error', 'Duplicate ID');
    return false;
  }

  // Check arrival time (>= 0)
  if (isNaN(arrivalTime) || arrivalTime < 0) {
    showToast('Arrival Time must be a non-negative number (0 or positive).', 'error', 'Invalid Arrival Time');
    return false;
  }

  // Check burst time (> 0)
  if (isNaN(burstTime) || burstTime <= 0) {
    showToast('Burst Time must be greater than zero (> 0). CPU execution requires time.', 'error', 'Invalid Burst Time');
    return false;
  }

  return true;
}

function handleAddProcess(e) {
  e.preventDefault();

  const pid = DOM.inputPid.value.trim().toUpperCase();
  const arrivalTime = parseFloat(DOM.inputAt.value);
  const burstTime = parseFloat(DOM.inputBt.value);

  if (!validateProcessInputs(pid, arrivalTime, burstTime)) {
    return;
  }

  const newProcess = {
    pid: pid,
    arrivalTime: arrivalTime,
    burstTime: burstTime,
    originalOrder: state.processes.length,
    color: PROCESS_COLORS[state.processes.length % PROCESS_COLORS.length]
  };

  state.processes.push(newProcess);
  showToast(`Process ${pid} (AT: ${arrivalTime}, BT: ${burstTime}) added to Job Pool.`, 'success', 'Process Registered');

  // Clear inputs and suggest next PID
  DOM.inputAt.value = '';
  DOM.inputBt.value = '';
  suggestNextPid();

  renderProcessPool();
  resetQueueAndSimulation();
}

function removeProcess(index) {
  if (index >= 0 && index < state.processes.length) {
    const removed = state.processes.splice(index, 1);
    state.processes.forEach((p, idx) => p.originalOrder = idx);
    showToast(`Removed process ${removed[0].pid}`, 'info');
    renderProcessPool();
    resetQueueAndSimulation();
    suggestNextPid();
  }
}

function renderProcessPool() {
  const count = state.processes.length;
  DOM.poolCountBadge.textContent = `${count} ${count === 1 ? 'Process' : 'Processes'}`;

  if (count === 0) {
    DOM.poolEmptyState.style.display = 'block';
    DOM.poolItemsWrapper.style.display = 'none';
    DOM.poolItemsWrapper.innerHTML = '';
    return;
  }

  DOM.poolEmptyState.style.display = 'none';
  DOM.poolItemsWrapper.style.display = 'flex';
  DOM.poolItemsWrapper.innerHTML = '';

  state.processes.forEach((proc, idx) => {
    const item = document.createElement('div');
    item.className = 'pool-item';
    item.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <span class="pool-item-id" style="border-color:${proc.color}; color:${proc.color};">${escapeHtml(proc.pid)}</span>
        <div class="pool-item-meta">
          <span>AT: <strong>${proc.arrivalTime}</strong></span>
          <span>BT: <strong>${proc.burstTime}</strong></span>
        </div>
      </div>
      <button class="pool-item-delete" title="Remove process" data-index="${idx}">
        ✕
      </button>
    `;

    item.querySelector('.pool-item-delete').addEventListener('click', () => removeProcess(idx));
    DOM.poolItemsWrapper.appendChild(item);
  });
}

/* --------------------------------------------------------------------------
   6. Sample Datasets
   -------------------------------------------------------------------------- */
/**
 * Loads the exact 4 sample processes requested in the project specification:
 * P1: Arrival Time = 0, Burst Time = 5
 * P2: Arrival Time = 1, Burst Time = 3
 * P3: Arrival Time = 2, Burst Time = 8
 * P4: Arrival Time = 3, Burst Time = 6
 */
function loadRequiredSampleData() {
  resetAll(false);

  state.processes = [
    { pid: 'P1', arrivalTime: 0, burstTime: 5, originalOrder: 0, color: PROCESS_COLORS[0] },
    { pid: 'P2', arrivalTime: 1, burstTime: 3, originalOrder: 1, color: PROCESS_COLORS[1] },
    { pid: 'P3', arrivalTime: 2, burstTime: 8, originalOrder: 2, color: PROCESS_COLORS[2] },
    { pid: 'P4', arrivalTime: 3, burstTime: 6, originalOrder: 3, color: PROCESS_COLORS[3] }
  ];

  renderProcessPool();
  suggestNextPid();
  showToast('Loaded 4 official project sample processes (P1, P2, P3, P4).', 'success', 'Sample Data Loaded');

  // Execute full scheduling automatically for immediate feedback
  runFcfsScheduling();
}

/**
 * Loads an idle gap scenario to demonstrate CPU idle periods:
 * P1: AT=0, BT=4
 * P2: AT=6, BT=3 (CPU idle from 4 to 6)
 * P3: AT=10, BT=2 (CPU idle from 9 to 10)
 */
function loadIdleSampleData() {
  resetAll(false);

  state.processes = [
    { pid: 'P1', arrivalTime: 0, burstTime: 4, originalOrder: 0, color: PROCESS_COLORS[0] },
    { pid: 'P2', arrivalTime: 6, burstTime: 3, originalOrder: 1, color: PROCESS_COLORS[1] },
    { pid: 'P3', arrivalTime: 10, burstTime: 2, originalOrder: 2, color: PROCESS_COLORS[2] }
  ];

  renderProcessPool();
  suggestNextPid();
  showToast('Loaded idle gap scenario to demonstrate CPU idle periods.', 'info', 'Idle Sample Loaded');
  runFcfsScheduling();
}

function resetAll(showNotification = true) {
  stopStepSimulation();
  state.processes = [];
  state.scheduledResults = [];
  state.ganttBlocks = [];
  state.liveQueue.clear();

  renderProcessPool();
  updateVisualQueueDisplay('Initialized');
  renderGanttChart();
  renderResultsTable();
  renderSummaryKPIs();
  suggestNextPid();

  if (showNotification) {
    showToast('All processes, queue memory, and results have been cleared.', 'info', 'System Reset');
  }
}

function resetQueueAndSimulation() {
  stopStepSimulation();
  state.scheduledResults = [];
  state.ganttBlocks = [];
  state.liveQueue.clear();
  updateVisualQueueDisplay('Idle');
  renderGanttChart();
  renderResultsTable();
  renderSummaryKPIs();
}

/* --------------------------------------------------------------------------
   7. FCFS Scheduling Algorithm (Driven by Queue Data Structure)
   -------------------------------------------------------------------------- */
/**
 * Executes the First-Come, First-Served CPU Scheduling Algorithm.
 * 
 * CORE ALGORITHM:
 * 1. Sort job pool by Arrival Time (preserve registration order if AT matches).
 * 2. Feed arriving processes into the FIFO Ready Queue using enqueue().
 * 3. When CPU is available, dequeue() the process at the FRONT.
 * 4. Calculate:
 *    - Completion Time (CT) = Start Time + Burst Time
 *    - Turnaround Time (TAT) = Completion Time - Arrival Time
 *    - Waiting Time (WT) = Turnaround Time - Burst Time (or Start Time - Arrival Time)
 * 5. If Arrival Time of next process > current CPU time, account for CPU IDLE time.
 */
function runFcfsScheduling() {
  stopStepSimulation();

  if (state.processes.length === 0) {
    showToast('No processes in Job Pool. Please add a process or load sample data.', 'warning', 'Pool Empty');
    return;
  }

  // 1. Stable sort by Arrival Time
  const sortedJobs = [...state.processes].sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) {
      return a.arrivalTime - b.arrivalTime;
    }
    return a.originalOrder - b.originalOrder;
  });

  // 2. Instantiate our custom Queue
  const readyQueue = new ProcessQueue();
  state.scheduledResults = [];
  state.ganttBlocks = [];

  let currentTime = 0;
  let jobIndex = 0;
  const totalJobs = sortedJobs.length;

  while (jobIndex < totalJobs || !readyQueue.isEmpty()) {
    // If the queue is empty and next process hasn't arrived yet -> CPU is IDLE
    if (readyQueue.isEmpty() && sortedJobs[jobIndex].arrivalTime > currentTime) {
      const idleStart = currentTime;
      const idleEnd = sortedJobs[jobIndex].arrivalTime;
      const idleDuration = idleEnd - idleStart;

      state.ganttBlocks.push({
        type: 'idle',
        pid: 'IDLE',
        startTime: idleStart,
        completionTime: idleEnd,
        duration: idleDuration
      });

      currentTime = idleEnd;
    }

    // Enqueue all processes that have arrived up to currentTime
    while (jobIndex < totalJobs && sortedJobs[jobIndex].arrivalTime <= currentTime) {
      readyQueue.enqueue(sortedJobs[jobIndex]);
      jobIndex++;
    }

    // Dequeue process at the FRONT
    const currentProcess = readyQueue.dequeue();
    if (currentProcess) {
      const startTime = currentTime;
      const completionTime = startTime + currentProcess.burstTime;
      const turnaroundTime = completionTime - currentProcess.arrivalTime;
      const waitingTime = turnaroundTime - currentProcess.burstTime;

      const result = {
        executionOrder: state.scheduledResults.length + 1,
        pid: currentProcess.pid,
        arrivalTime: currentProcess.arrivalTime,
        burstTime: currentProcess.burstTime,
        startTime: startTime,
        completionTime: completionTime,
        turnaroundTime: turnaroundTime,
        waitingTime: waitingTime,
        color: currentProcess.color
      };

      state.scheduledResults.push(result);

      state.ganttBlocks.push({
        type: 'process',
        pid: result.pid,
        startTime: startTime,
        completionTime: completionTime,
        duration: result.burstTime,
        color: result.color,
        tat: turnaroundTime,
        wt: waitingTime
      });

      currentTime = completionTime;
    }
  }

  // Update Visuals
  renderGanttChart();
  renderResultsTable();
  renderSummaryKPIs();

  // Populate queue display with completed state
  updateVisualQueueDisplay('Completed');

  showToast(`FCFS scheduling completed for ${state.scheduledResults.length} processes.`, 'success', 'Scheduling Done');
}

/* --------------------------------------------------------------------------
   8. Visual Queue & Memory Inspector
   -------------------------------------------------------------------------- */
function updateVisualQueueDisplay(lastOpName = 'Operation') {
  const q = state.liveQueue;
  const activeItems = q.display();

  DOM.diagFront.textContent = q.frontIndex;
  DOM.diagRear.textContent = q.rearIndex;
  DOM.diagSize.textContent = q.size();
  
  const peekItem = q.peek();
  DOM.diagPeek.textContent = peekItem ? peekItem.pid : 'None';
  DOM.diagLastOp.textContent = lastOpName;

  DOM.queueStateText.textContent = q.isEmpty()
    ? 'Ready Queue: Empty'
    : `Ready Queue: ${q.size()} Process(es) waiting`;

  DOM.visualQueueTrack.innerHTML = '';

  if (activeItems.length === 0) {
    DOM.visualQueueTrack.innerHTML = `
      <div class="queue-placeholder">
        Ready Queue is currently empty. Start simulation or click Step-by-Step.
      </div>
    `;
    return;
  }

  activeItems.forEach((proc, idx) => {
    const node = document.createElement('div');
    node.className = `queue-node ${idx === 0 ? 'front-node' : ''}`;
    node.style.borderColor = proc.color || '#10b981';

    node.innerHTML = `
      <span class="queue-node-id">${escapeHtml(proc.pid)}</span>
      <span class="queue-node-sub">AT:${proc.arrivalTime} BT:${proc.burstTime}</span>
    `;

    DOM.visualQueueTrack.appendChild(node);
  });
}

/* --------------------------------------------------------------------------
   9. Interactive Step-by-Step Simulation
   -------------------------------------------------------------------------- */
function initStepSimulation() {
  if (state.processes.length === 0) {
    showToast('Add processes or load sample data before starting step simulation.', 'warning');
    return;
  }

  stopStepSimulation();

  // Sort jobs by arrival time
  state.sim.sortedJobs = [...state.processes].sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
    return a.originalOrder - b.originalOrder;
  });

  state.sim.currentTime = 0;
  state.sim.jobIndex = 0;
  state.sim.currentProcess = null;
  state.sim.remainingBurst = 0;
  state.sim.isRunning = false;

  state.liveQueue.clear();
  state.scheduledResults = [];
  state.ganttBlocks = [];

  // Enable step controls
  DOM.btnStepNext.disabled = false;
  DOM.simClockDisplay.textContent = 'T = 0';
  DOM.simCpuState.textContent = 'Ready to begin simulation';
  DOM.simCpuBox.style.borderColor = '';

  updateVisualQueueDisplay('Simulation Initialized');
  renderGanttChart();
  renderResultsTable();
  renderSummaryKPIs();

  showToast('Step-by-step simulation initialized. Click "Step Forward" or "Auto Play".', 'info', 'Simulation Ready');
}

function stepForwardSimulation() {
  const sim = state.sim;
  const q = state.liveQueue;
  const jobs = sim.sortedJobs;
  const t = sim.currentTime;

  DOM.simClockDisplay.textContent = `T = ${t}`;

  // 1. Check if any process arrives at current time T
  while (sim.jobIndex < jobs.length && jobs[sim.jobIndex].arrivalTime <= t) {
    const arrivingProcess = jobs[sim.jobIndex];
    q.enqueue(arrivingProcess);
    sim.jobIndex++;
    updateVisualQueueDisplay(`enqueue(${arrivingProcess.pid})`);
  }

  // 2. Check if CPU is currently busy with a process
  if (sim.currentProcess !== null) {
    sim.remainingBurst--;

    // Process finishes now
    if (sim.remainingBurst === 0) {
      const p = sim.currentProcess;
      const ct = t;
      const tat = ct - p.arrivalTime;
      const wt = tat - p.burstTime;

      state.scheduledResults.push({
        executionOrder: state.scheduledResults.length + 1,
        pid: p.pid,
        arrivalTime: p.arrivalTime,
        burstTime: p.burstTime,
        startTime: p.startTime,
        completionTime: ct,
        turnaroundTime: tat,
        waitingTime: wt,
        color: p.color
      });

      state.ganttBlocks.push({
        type: 'process',
        pid: p.pid,
        startTime: p.startTime,
        completionTime: ct,
        duration: p.burstTime,
        color: p.color,
        tat: tat,
        wt: wt
      });

      renderGanttChart();
      renderResultsTable();
      renderSummaryKPIs();

      sim.currentProcess = null;
    }
  }

  // 3. If CPU is now free, attempt to dequeue next process from FRONT of Ready Queue
  if (sim.currentProcess === null) {
    if (!q.isEmpty()) {
      const nextProc = q.dequeue();
      nextProc.startTime = t;
      sim.currentProcess = nextProc;
      sim.remainingBurst = nextProc.burstTime;

      DOM.simCpuState.innerHTML = `<span style="color:${nextProc.color}">Executing ${nextProc.pid}</span> (Remaining BT: ${sim.remainingBurst})`;
      DOM.simCpuBox.style.borderColor = nextProc.color;

      updateVisualQueueDisplay(`dequeue() ➔ ${nextProc.pid}`);
    } else {
      // Check if all processes are finished
      if (sim.jobIndex >= jobs.length && sim.currentProcess === null) {
        DOM.simCpuState.textContent = 'All Processes Completed Successfully!';
        DOM.simCpuBox.style.borderColor = '#10b981';
        DOM.btnStepNext.disabled = true;
        stopStepSimulation();
        showToast('All processes finished execution!', 'success', 'Complete');
        return;
      }

      DOM.simCpuState.textContent = 'CPU Idle (Waiting for process arrival)';
      DOM.simCpuBox.style.borderColor = '#f59e0b';
    }
  } else {
    DOM.simCpuState.innerHTML = `<span style="color:${sim.currentProcess.color}">Executing ${sim.currentProcess.pid}</span> (Remaining BT: ${sim.remainingBurst})`;
  }

  // Advance clock
  sim.currentTime++;
}

function toggleAutoPlay() {
  if (state.sim.isRunning) {
    stopStepSimulation();
  } else {
    if (DOM.btnStepNext.disabled && state.scheduledResults.length > 0) {
      initStepSimulation();
    }
    state.sim.isRunning = true;
    DOM.btnAutoText.textContent = '⏸ Pause';
    DOM.sim.timer = setInterval(stepForwardSimulation, 700);
  }
}

function stopStepSimulation() {
  state.sim.isRunning = false;
  clearInterval(state.sim.timer);
  DOM.btnAutoText.textContent = '▶ Auto Play';
}

/* --------------------------------------------------------------------------
   10. Gantt Chart Renderer
   -------------------------------------------------------------------------- */
function renderGanttChart() {
  if (state.ganttBlocks.length === 0) {
    DOM.ganttTrack.innerHTML = `
      <div class="gantt-placeholder">
        Execute scheduling to generate the interactive Gantt chart.
      </div>
    `;
    DOM.ganttAxis.innerHTML = '';
    DOM.ganttLegend.innerHTML = `
      <div class="legend-item">
        <span class="legend-color idle-box"></span>
        <span>CPU Idle Period</span>
      </div>
    `;
    DOM.ganttTotalSpan.textContent = 'Total Duration: 0 units';
    return;
  }

  const lastBlock = state.ganttBlocks[state.ganttBlocks.length - 1];
  const totalDuration = lastBlock.completionTime;
  DOM.ganttTotalSpan.textContent = `Total Duration: ${totalDuration} units`;

  DOM.ganttTrack.innerHTML = '';
  DOM.ganttAxis.innerHTML = '';
  DOM.ganttLegend.innerHTML = `
    <div class="legend-item">
      <span class="legend-color idle-box"></span>
      <span>CPU Idle Period</span>
    </div>
  `;

  const timestamps = new Set([0]);

  state.ganttBlocks.forEach((block) => {
    const widthPercent = (block.duration / totalDuration) * 100;
    const bar = document.createElement('div');
    bar.className = `gantt-bar-block ${block.type === 'idle' ? 'idle-block' : ''}`;
    bar.style.width = `${widthPercent}%`;

    if (block.type === 'process') {
      bar.style.backgroundColor = block.color;
      bar.title = `Process ${block.pid}\nStart Time: ${block.startTime}\nFinish Time: ${block.completionTime}\nDuration: ${block.duration}\nTurnaround: ${block.tat}\nWaiting Time: ${block.wt}`;
      bar.innerHTML = `
        <span class="gantt-bar-pid">${escapeHtml(block.pid)}</span>
        <span class="gantt-bar-dur">${block.duration}u</span>
      `;

      // Legend Item
      const leg = document.createElement('div');
      leg.className = 'legend-item';
      leg.innerHTML = `
        <span class="legend-color" style="background-color:${block.color};"></span>
        <span>${escapeHtml(block.pid)}</span>
      `;
      DOM.ganttLegend.appendChild(leg);
    } else {
      bar.title = `CPU Idle: T=${block.startTime} to T=${block.completionTime} (Duration: ${block.duration})`;
      bar.innerHTML = `
        <span class="gantt-bar-pid">IDLE</span>
        <span class="gantt-bar-dur">${block.duration}u</span>
      `;
    }

    DOM.ganttTrack.appendChild(bar);

    timestamps.add(block.startTime);
    timestamps.add(block.completionTime);
  });

  // Time Ticks
  Array.from(timestamps).sort((a, b) => a - b).forEach(t => {
    const percent = (t / totalDuration) * 100;
    const tick = document.createElement('span');
    tick.className = 'time-tick';
    tick.style.left = `${percent}%`;
    tick.textContent = t;
    DOM.ganttAxis.appendChild(tick);
  });
}

/* --------------------------------------------------------------------------
   11. Results Table & Summary KPIs
   -------------------------------------------------------------------------- */
function renderResultsTable() {
  if (state.scheduledResults.length === 0) {
    DOM.resultsTbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center text-muted py-6">
          No schedule computed yet. Add processes and click <strong>"Start Scheduling"</strong>.
        </td>
      </tr>
    `;
    DOM.resultsTfoot.style.display = 'none';
    return;
  }

  DOM.resultsTbody.innerHTML = '';
  let totalTat = 0;
  let totalWt = 0;

  state.scheduledResults.forEach((res) => {
    totalTat += res.turnaroundTime;
    totalWt += res.waitingTime;

    const row = document.createElement('tr');
    row.innerHTML = `
      <td><strong>${res.executionOrder}</strong></td>
      <td><span class="badge" style="background:${res.color}25; color:${res.color}; border:1px solid ${res.color}50;">${escapeHtml(res.pid)}</span></td>
      <td>${res.arrivalTime}</td>
      <td>${res.burstTime}</td>
      <td><strong>${res.completionTime}</strong></td>
      <td style="color:var(--sky); font-weight:700;">${res.turnaroundTime}</td>
      <td style="color:var(--emerald-400); font-weight:700;">${res.waitingTime}</td>
      <td><span class="badge badge-emerald">Executed</span></td>
    `;
    DOM.resultsTbody.appendChild(row);
  });

  const count = state.scheduledResults.length;
  const avgTat = (totalTat / count).toFixed(2);
  const avgWt = (totalWt / count).toFixed(2);

  DOM.resultsTfoot.style.display = 'table-footer-group';
  DOM.footAvgTat.innerHTML = `<strong>Avg TAT: ${avgTat}</strong>`;
  DOM.footAvgWt.innerHTML = `<strong>Avg WT: ${avgWt}</strong>`;
}

function renderSummaryKPIs() {
  if (state.scheduledResults.length === 0) {
    DOM.kpiAvgWt.textContent = '0.00';
    DOM.kpiAvgTat.textContent = '0.00';
    DOM.kpiBusyTime.textContent = '0';
    DOM.kpiIdleTime.textContent = '0';
    DOM.kpiUtilization.textContent = '0%';
    return;
  }

  const count = state.scheduledResults.length;
  const totalWt = state.scheduledResults.reduce((acc, r) => acc + r.waitingTime, 0);
  const totalTat = state.scheduledResults.reduce((acc, r) => acc + r.turnaroundTime, 0);
  const totalBusy = state.scheduledResults.reduce((acc, r) => acc + r.burstTime, 0);

  const totalIdle = state.ganttBlocks
    .filter(b => b.type === 'idle')
    .reduce((acc, b) => acc + b.duration, 0);

  const totalTime = totalBusy + totalIdle;
  const utilization = totalTime > 0 ? ((totalBusy / totalTime) * 100).toFixed(1) : 0;

  DOM.kpiAvgWt.textContent = (totalWt / count).toFixed(2);
  DOM.kpiAvgTat.textContent = (totalTat / count).toFixed(2);
  DOM.kpiBusyTime.textContent = `${totalBusy}u`;
  DOM.kpiIdleTime.textContent = `${totalIdle}u`;
  DOM.kpiUtilization.textContent = `${utilization}%`;
}

/* --------------------------------------------------------------------------
   12. Export Utilities
   -------------------------------------------------------------------------- */
function exportResultsToCsv() {
  if (state.scheduledResults.length === 0) {
    showToast('No scheduling results to export.', 'warning');
    return;
  }

  const headers = ['Execution Order', 'Process ID', 'Arrival Time', 'Burst Time', 'Completion Time', 'Turnaround Time', 'Waiting Time'];
  const rows = state.scheduledResults.map(r => [
    r.executionOrder,
    r.pid,
    r.arrivalTime,
    r.burstTime,
    r.completionTime,
    r.turnaroundTime,
    r.waitingTime
  ]);

  const csv = 'data:text/csv;charset=utf-8,' +
    [headers.join(','), ...rows.map(e => e.join(','))].join('\n');

  const encodedUri = encodeURI(csv);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `FCFS_Queue_Schedule_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  showToast('Results exported as CSV file.', 'success');
}

/* --------------------------------------------------------------------------
   13. Event Listeners & Initialization
   -------------------------------------------------------------------------- */
function registerEventListeners() {
  DOM.processForm.addEventListener('submit', handleAddProcess);
  DOM.btnLoadSample.addEventListener('click', loadRequiredSampleData);
  DOM.btnLoadIdleSample.addEventListener('click', loadIdleSampleData);
  DOM.btnClearAll.addEventListener('click', () => resetAll(true));
  DOM.btnStartSchedule.addEventListener('click', runFcfsScheduling);

  // Step simulation controls
  DOM.btnStepSim.addEventListener('click', initStepSimulation);
  DOM.btnStepNext.addEventListener('click', stepForwardSimulation);
  DOM.btnStepAuto.addEventListener('click', toggleAutoPlay);
  DOM.btnStepReset.addEventListener('click', initStepSimulation);

  // Export & Print
  DOM.btnExportCsv.addEventListener('click', exportResultsToCsv);
  DOM.btnPrint.addEventListener('click', () => window.print());
}

document.addEventListener('DOMContentLoaded', () => {
  registerEventListeners();
  suggestNextPid();
  updateVisualQueueDisplay('Ready');

  // Automatically load the official sample processes so the page opens fully populated
  loadRequiredSampleData();

  console.log('FCFS CPU Scheduling Simulator using Queue Data Structure initialized successfully.');
});
