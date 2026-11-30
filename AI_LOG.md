# AI Usage Log & Academic Disclosure (AI_LOG.md)
### Project: FCFS CPU Scheduling Simulator Using Queue Data Structure
### Course: Data Structures and Applications (DSA) Capstone Project

---

## 1. Overview & Academic Integrity Declaration
This document outlines how Artificial Intelligence (AI) was utilized in the conceptualization, architecture design, code development, and testing of this Capstone project. The project was engineered to adhere to strict academic standards, emphasizing a manual, foundational implementation of the **Queue Data Structure** rather than relying on black-box or external libraries.

---

## 2. AI Assistant & Model Details
* **AI Tool / Environment**: Antigravity Assistant (Google DeepMind)
* **Underlying Model**: Gemini 3.8 Flash
* **Date of Generation**: November 2026
* **Target Environment**: Standard Modern Web Browsers (Chrome, Edge, Firefox, Safari)

---

## 3. Prompts & Interaction Stages

### Stage 1: Problem Definition & Constraints
* **Prompt Intent**: "Build a complete, functional and professional-looking website for my college Data Structures and Applications Capstone project. Project title: FCFS CPU Scheduling Simulator Using Queue Data Structure. Technologies: HTML5, CSS3, JavaScript. Important: Implement the Queue Data Structure manually without external libraries."
* **AI Contribution**: 
  - Formulated the software architecture mapping the manual FIFO Queue class directly to the Operating System Ready Queue.
  - Designed pointer-based memory mechanics (`frontIndex`, `rearIndex`) to achieve true $O(1)$ time complexity for enqueue and dequeue operations.

### Stage 2: Algorithm & Data Structure Implementation
* **Prompt Intent**: "Ensure the Queue Data Structure is the heart of the application and handle CPU idle time correctly when the next process arrives after the previous finishes."
* **AI Contribution**:
  - Implemented the `ProcessQueue` class containing `enqueue()`, `dequeue()`, `peek()`, `isEmpty()`, and `display()`.
  - Constructed the scheduling loop where arriving processes must pass through `readyQueue.enqueue()` before being dequeued to the CPU.
  - Built CPU idle interval detection for scenarios where the ready queue is empty between process arrival times.

### Stage 3: UI/UX & Visual Simulation
* **Prompt Intent**: "A clean green, white and dark-themed design with separate sections for process input, queue visualization, scheduling results and Gantt chart. Allow users to run the scheduling simulation step by step."
* **AI Contribution**:
  - Authored responsive CSS with a dark navy background, emerald green accents, and crisp monospace data displays.
  - Designed an interactive visual queue track displaying `FRONT (Dequeue)` and `REAR (Enqueue)` arrows, live pointer diagnostics, and a clock ticker.
  - Developed a horizontal Gantt chart with proportional block widths and diagonal stripes for idle times.

### Stage 4: Testing & Verification
* **Prompt Intent**: "Verify the official 4 sample processes: P1(0,5), P2(1,3), P3(2,8), P4(3,6)."
* **AI Contribution**:
  - Ran automated validation tests using Node.js in the terminal.
  - Confirmed outputs:
    * Process Completion Times: $P1=5, P2=8, P3=16, P4=22$
    * Process Waiting Times: $P1=0, P2=4, P3=6, P4=13$
    * Average Turnaround Time: $11.25\text{ time units}$
    * Average Waiting Time: $5.75\text{ time units}$
    * Zero syntax errors and $100\%$ formula accuracy.

---

## 4. Key Learnings & Human Verification
1. **Pointers vs Array Shifting**: Implementing a queue using `frontIndex` and `rearIndex` is significantly more efficient ($O(1)$) than using JavaScript's native `.shift()` ($O(N)$).
2. **Deterministic Scheduling**: FCFS is non-preemptive and deterministic, making arrival time sorting and stable tie-breaking essential.
3. **Queue Visibility**: Visualizing the queue state (Front pointer, Rear pointer, active elements) bridges theoretical computer science concepts with interactive software.
