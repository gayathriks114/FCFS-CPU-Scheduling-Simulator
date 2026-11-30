# FCFS CPU Scheduling Simulator Using Queue Data Structure
### Data Structures and Applications (DSA) Capstone Project

---

## 📌 1. Project Objective
The objective of this Capstone project is to design and develop an interactive **First-Come, First-Served (FCFS) CPU Scheduling Simulator** powered by a **manually implemented FIFO (First-In, First-Out) Queue Data Structure**.

In Operating Systems, the CPU scheduler relies on the Ready Queue to determine which process gains CPU access next. This project demonstrates how the Queue data structure directly manages process arrivals, queues them in arrival order, and dispatches them sequentially to the CPU without preemption.

---

## 🏗️ 2. Project Architecture & System Design

```
+-------------------------------------------------------------+
|                     USER INPUT / JOB POOL                   |
|         Process ID (P1, P2...), Arrival Time, Burst Time     |
+-------------------------------------------------------------+
                               |
                               | (Arrival Order Sort - O(N log N))
                               v
+-------------------------------------------------------------+
|                FIFO READY QUEUE DATA STRUCTURE              |
|        Array Backing Store + Front & Rear Pointers          |
|                                                             |
|   ENQUEUE (at REAR)                  DEQUEUE (from FRONT)   |
|   ===> [ P3 ] [ P2 ] [ P1 ] ===> Allocated to CPU Core      |
+-------------------------------------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                   CPU EXECUTION DISPATCHER                  |
|     Tracks Current Time (T), Start Time (ST), Burst Time    |
|       Detects and Inserts CPU Idle Gaps when Queue is Empty  |
+-------------------------------------------------------------+
                               |
        +----------------------+----------------------+
        |                                             |
        v                                             v
+-----------------------------+       +-----------------------------+
|    HORIZONTAL GANTT CHART   |       |     RESULTS TABLE & METRICS |
|  Visual Timeline Execution  |       |   CT = ST + BT              |
|  Colored Process Blocks     |       |   TAT = CT - AT             |
|  Striped CPU Idle Intervals |       |   WT = TAT - BT             |
+-----------------------------+       +-----------------------------+
```

---

## ⚙️ 3. Queue Data Structure Implementation (DSA Core)

Unlike basic simulators that rely on high-level libraries or `Array.prototype.shift()` (which takes $O(N)$ due to element shifting), our simulator implements a **pointer-based Queue Class** with true $O(1)$ operations:

```javascript
class ProcessQueue {
  constructor() {
    this.items = [];      // Array buffer
    this.frontIndex = 0;  // Points to front process
    this.rearIndex = 0;   // Points to rear insertion slot
  }

  // 1. Enqueue: Adds process to rear (O(1))
  enqueue(process) {
    this.items[this.rearIndex] = process;
    this.rearIndex++;
    return true;
  }

  // 2. Dequeue: Removes process from front (O(1))
  dequeue() {
    if (this.isEmpty()) return null;
    const process = this.items[this.frontIndex];
    delete this.items[this.frontIndex]; // Memory hygiene
    this.frontIndex++;
    if (this.isEmpty()) { // Reset pointers when empty
      this.items = [];
      this.frontIndex = 0;
      this.rearIndex = 0;
    }
    return process;
  }

  // 3. Peek: Inspects front element (O(1))
  peek() {
    return this.isEmpty() ? null : this.items[this.frontIndex];
  }

  // 4. IsEmpty: Checks if queue is empty (O(1))
  isEmpty() {
    return this.frontIndex >= this.rearIndex;
  }

  // 5. Display: Returns active processes from front to rear
  display() {
    const list = [];
    for (let i = this.frontIndex; i < this.rearIndex; i++) {
      if (this.items[i] !== undefined) list.push(this.items[i]);
    }
    return list;
  }
}
```

---

## 🧮 4. Mathematical Formulas & Sample Case Proof

### Formulas:
* **Start Time ($ST$)**: $\max(AT_i, CT_{i-1})$
* **Completion Time ($CT$)**: $ST + BT$
* **Turnaround Time ($TAT$)**: $CT - AT$
* **Waiting Time ($WT$)**: $TAT - BT$ (or $ST - AT$)
* **Average Waiting Time**: $\frac{\sum WT}{N}$
* **Average Turnaround Time**: $\frac{\sum TAT}{N}$

### Benchmark Test Case (Official Capstone Sample):
* **P1**: $AT = 0, BT = 5$
* **P2**: $AT = 1, BT = 3$
* **P3**: $AT = 2, BT = 8$
* **P4**: $AT = 3, BT = 6$

#### Trace Table:

| Process ID | Arrival Time ($AT$) | Burst Time ($BT$) | Start Time ($ST$) | Completion Time ($CT$) | Turnaround Time ($TAT = CT - AT$) | Waiting Time ($WT = TAT - BT$) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **P1** | 0 | 5 | 0 | 5 | $5 - 0 =$ **5** | $5 - 5 =$ **0** |
| **P2** | 1 | 3 | 5 | 8 | $8 - 1 =$ **7** | $7 - 3 =$ **4** |
| **P3** | 2 | 8 | 8 | 16 | $16 - 2 =$ **14** | $14 - 8 =$ **6** |
| **P4** | 3 | 6 | 16 | 22 | $22 - 3 =$ **19** | $19 - 6 =$ **13** |

#### Summary Output:
* **Total Elapsed CPU Time**: $22\text{ units}$
* **Average Turnaround Time ($ATAT$)**: $\frac{5 + 7 + 14 + 19}{4} = \frac{45}{4} = \mathbf{11.25\text{ units}}$
* **Average Waiting Time ($AWT$)**: $\frac{0 + 4 + 6 + 13}{4} = \frac{23}{4} = \mathbf{5.75\text{ units}}$
* **CPU Idle Time**: $0\text{ units}$
* **CPU Utilization**: $\mathbf{100\%}$

---

## ⏱️ 5. Time & Space Complexity Analysis

| Component / Operation | Time Complexity | Space Complexity | Explanation |
| :--- | :---: | :---: | :--- |
| `enqueue()` | **$O(1)$** | **$O(1)$** | Insertion at the `rearIndex` pointer requires constant time. |
| `dequeue()` | **$O(1)$** | **$O(1)$** | Reading from `frontIndex` and advancing the pointer requires constant time. |
| `peek()` | **$O(1)$** | **$O(1)$** | Direct array index access at `frontIndex`. |
| `isEmpty()` | **$O(1)$** | **$O(1)$** | Pointer comparison (`frontIndex >= rearIndex`). |
| **Arrival Sorting** | **$O(N \log N)$** | **$O(1)$** | Initial stable sort of registered processes by Arrival Time. |
| **Queue Dispatching** | **$O(N)$** | **$O(N)$** | Exactly $N$ enqueues and $N$ dequeues during scheduling. |
| **Total Algorithm** | **$O(N \log N)$** | **$O(N)$** | Dominated by arrival sorting; linear memory for queue storage. |

---

## 💻 6. Installation & Execution Guide

### Direct Execution:
1. Navigate to the project directory:
   ```text
   C:\Users\DELL\.gemini\antigravity\scratch\fcfs-queue-simulator
   ```
2. Double click **`index.html`** to open in any web browser (Chrome, Edge, Firefox).
3. The project runs $100\%$ client-side with zero external dependencies, backend, or database required.

---

## 🐙 7. Instructions for Uploading to GitHub

To submit this project to your college GitHub repository:

1. **Install Git** (if not already installed).
2. Open terminal/PowerShell in this project directory:
   ```bash
   cd C:\Users\DELL\.gemini\antigravity\scratch\fcfs-queue-simulator
   ```
3. Initialize the repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: FCFS CPU Scheduling Simulator using Queue Data Structure"
   ```
4. Create a new public repository on GitHub named `fcfs-queue-simulator`.
5. Link and push your code:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/fcfs-queue-simulator.git
   git branch -M main
   git push -u origin main
   ```
6. **Enable GitHub Pages for a Live Link**:
   - On GitHub, go to **Settings > Pages**.
   - Under *Branch*, select `main` and `/ (root)`, then click **Save**.
   - Your live website will be accessible at: `https://YOUR_USERNAME.github.io/fcfs-queue-simulator/`

---

## 🎓 8. Viva Voce Questions & Answers (For Evaluation)

**Q1: Why did you use a Queue Data Structure for FCFS?**
> *Answer:* FCFS scheduling operates strictly on the FIFO (First-In, First-Out) principle. A Queue data structure is the natural choice because elements enter at the rear and leave from the front, mirroring the exact order in which processes arrive in the CPU ready queue.

**Q2: What is the time complexity of your queue operations?**
> *Answer:* All basic queue operations (`enqueue`, `dequeue`, `peek`, `isEmpty`) run in $O(1)$ constant time because we implemented explicit `frontIndex` and `rearIndex` pointers, avoiding costly array element shifts ($O(N)$).

**Q3: How does the system handle CPU idle time?**
> *Answer:* If the Ready Queue is empty and the next registered process arrives at $AT > \text{currentTime}$, the scheduler advances the clock to the process arrival time and records an explicit CPU Idle interval on the Gantt chart.

**Q4: What is the Convoy Effect?**
> *Answer:* The Convoy Effect occurs in FCFS when a process with a very large burst time arrives first, causing all subsequent short processes to wait behind it, significantly increasing the average waiting time.
