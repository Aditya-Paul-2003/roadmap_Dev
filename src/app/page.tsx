"use client";
import { useState, useEffect, ReactNode } from 'react';
import Chatbot from '@/components/Chatbot';

interface Win {
  text: string;
  date: string;
}

const NOTE_TEMPLATE = `TOPIC: 
DATE: [date]

WHAT IT IS (one sentence, plain English):


WHY IT EXISTS (what problem it solves):


HOW IT WORKS (mental model, no jargon):


CODE EXAMPLE (simplest version I wrote myself):


WHAT CONFUSED ME AT FIRST:


HOW I UNDERSTAND IT NOW:`;

const months = [
  { name: 'Month 1 — JS + Node', color: 'blue', weeks: [1, 2, 3, 4] },
  { name: 'Month 2 — Database + Auth', color: 'teal', weeks: [5, 6, 7, 8] },
  { name: 'Month 3 — Real Project + React', color: 'coral', weeks: [9, 10, 11, 12] },
];

const weekData = [
  { week: 1, title: 'JS mental models', month: 'blue' },
  { week: 2, title: 'Async JS', month: 'blue' },
  { week: 3, title: 'Node.js raw', month: 'blue' },
  { week: 4, title: 'Express fundamentals', month: 'blue' },
  { week: 5, title: 'PostgreSQL', month: 'teal' },
  { week: 6, title: 'Express + Postgres', month: 'teal' },
  { week: 7, title: 'Authentication', month: 'teal' },
  { week: 8, title: 'Error handling', month: 'teal' },
  { week: 9, title: 'Real project (pt.1)', month: 'coral' },
  { week: 10, title: 'Real project (pt.2)', month: 'coral' },
  { week: 11, title: 'React basics', month: 'coral' },
  { week: 12, title: 'Full-stack deploy', month: 'coral' },
];

const colorMap: Record<string, string> = { blue: 'var(--blue)', teal: 'var(--teal)', coral: 'var(--coral)' };
const bgMap: Record<string, string> = { blue: 'var(--blue-bg2)', teal: 'var(--teal-bg2)', coral: 'var(--coral-bg2)' };

export default function RoadmapPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [wins, setWins] = useState<Win[]>([]);
  const [winInput, setWinInput] = useState('');
  const [progress, setProgress] = useState<Record<number, boolean>>({});
  const [noteData, setNoteData] = useState<Record<string, string>>({});
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [noteTopic, setNoteTopic] = useState('');
  const [noteEditor, setNoteEditor] = useState('');
  const [saveStatus, setSaveStatus] = useState('');

  // Hover states for Note buttons
  const [isNewHover, setIsNewHover] = useState(false);
  const [isLoadHover, setIsLoadHover] = useState(false);

  // Sidebar toggle
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Scroll to section
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setSidebarOpen(false);
  };

  // Click outside sidebar to close on mobile
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (window.innerWidth <= 900 && sidebarOpen) {
        const sb = document.getElementById('sidebar');
        const btn = document.getElementById('menu-btn');
        if (sb && btn && !sb.contains(e.target as Node) && !btn.contains(e.target as Node)) {
          setSidebarOpen(false);
        }
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [sidebarOpen]);

  // Active section tracking on scroll
  useEffect(() => {
    const sections = [
      'hero', 'diagnosis', 'stack', 'schedule', 'aimethod', 
      'memory', 'weekplan', 'selflearn', 'confidence', 
      'tracker', 'winlog', 'notes', 'resources'
    ];
    const handleScroll = () => {
      let current = 'hero';
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top < 120) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fade-in animation on scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).style.animation = 'fadeIn .5s ease forwards';
          }
        });
      },
      { threshold: 0.05 }
    );
    document.querySelectorAll('.section').forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Load localStorage data after mount
  useEffect(() => {
    try {
      const savedWins = localStorage.getItem('dev_wins');
      if (savedWins) setWins(JSON.parse(savedWins));

      const savedProgress = localStorage.getItem('dev_progress');
      if (savedProgress) setProgress(JSON.parse(savedProgress));

      const savedNotes = localStorage.getItem('dev_notes');
      if (savedNotes) setNoteData(JSON.parse(savedNotes));
    } catch (e) {
      console.error("Failed to load data from localStorage:", e);
    }
  }, []);

  // Win Log Handlers
  const addWin = () => {
    const text = winInput.trim();
    if (!text) return;
    const now = new Date();
    const date = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const updatedWins = [...wins, { text, date }];
    setWins(updatedWins);
    localStorage.setItem('dev_wins', JSON.stringify(updatedWins));
    setWinInput('');
  };

  const deleteWin = (index: number) => {
    const updatedWins = wins.filter((_, i) => i !== index);
    setWins(updatedWins);
    localStorage.setItem('dev_wins', JSON.stringify(updatedWins));
  };

  // Progress Tracker Handlers
  const toggleWeekDone = (w: number) => {
    const updated = { ...progress, [w]: !progress[w] };
    setProgress(updated);
    localStorage.setItem('dev_progress', JSON.stringify(updated));
  };

  // Note Handlers
  const openNote = (key: string) => {
    setActiveNote(key);
    setNoteEditor(noteData[key] || '');
  };

  const newNote = () => {
    const topic = noteTopic.trim();
    if (!topic) {
      document.getElementById('note-topic')?.focus();
      return;
    }
    const newNoteData = { ...noteData };
    if (!newNoteData[topic]) {
      const dateStr = new Date().toLocaleDateString('en-IN');
      newNoteData[topic] = NOTE_TEMPLATE.replace('TOPIC: ', 'TOPIC: ' + topic).replace('[date]', dateStr);
    }
    setNoteData(newNoteData);
    localStorage.setItem('dev_notes', JSON.stringify(newNoteData));
    setActiveNote(topic);
    setNoteEditor(newNoteData[topic]);
    setNoteTopic('');
  };

  const loadNoteTemplate = () => {
    const dateStr = new Date().toLocaleDateString('en-IN');
    setNoteEditor(NOTE_TEMPLATE.replace('[date]', dateStr));
  };

  const saveNote = (targetNote: string | null, content: string, isAuto = false) => {
    let noteKey = targetNote;
    if (!noteKey) {
      const topic = noteTopic.trim();
      if (!topic) {
        if (!isAuto) document.getElementById('note-topic')?.focus();
        return;
      }
      noteKey = topic;
      setActiveNote(topic);
      setNoteTopic('');
    }
    const newNoteData = { ...noteData, [noteKey]: content };
    setNoteData(newNoteData);
    localStorage.setItem('dev_notes', JSON.stringify(newNoteData));
    
    if (!isAuto) {
      setSaveStatus('Saved ✓');
      setTimeout(() => setSaveStatus(''), 2000);
    }
  };

  // Auto-save notes
  useEffect(() => {
    if (activeNote) {
      const timer = setInterval(() => {
        saveNote(activeNote, noteEditor, true);
      }, 30000);
      return () => clearInterval(timer);
    }
  }, [activeNote, noteEditor, noteData]);

  // Accordion Header Toggle
  const toggleAcc = (e: React.MouseEvent<HTMLDivElement>) => {
    const header = e.currentTarget;
    const body = header.nextElementSibling;
    const arrow = header.querySelector('.acc-arrow');
    if (body && arrow) {
      body.classList.toggle('open');
      arrow.classList.toggle('open');
    }
  };

  // Week Header Toggle
  const toggleWeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const header = e.currentTarget;
    const body = header.nextElementSibling;
    const arrow = header.querySelector('.week-arrow');
    if (body && arrow) {
      body.classList.toggle('open');
      arrow.classList.toggle('open');
    }
  };

  // Copy Prompt Helper
  const copyPrompt = (e: React.MouseEvent<HTMLButtonElement>, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      const btn = e.currentTarget;
      btn.textContent = '✓ Copied!';
      btn.classList.add('copied');
      setTimeout(() => {
        btn.textContent = '📋 Copy this prompt';
        btn.classList.remove('copied');
      }, 2000);
    });
  };

  return (
    <>
      {/*  Mobile Menu Button  */}
      <button id="menu-btn" onClick={toggleSidebar} aria-label="Menu" className={sidebarOpen ? 'open' : ''}>
        <span></span><span></span><span></span>
      </button>

      {/*  ════════════════ SIDEBAR ════════════════  */}
      <aside id="sidebar" className={sidebarOpen ? 'open' : ''}>
        <div id="sidebar-logo">
          <h1>Dev Learning System</h1>
          <p>Your personal roadmap</p>
        </div>
        <nav>
          <div className="nav-section">Foundation</div>
          <a className={`nav-link ${activeSection === 'hero' ? 'active' : ''}`} onClick={() => scrollTo('hero')}>
            <span className="nav-dot"></span>Overview
          </a>
          <a className={`nav-link ${activeSection === 'diagnosis' ? 'active' : ''}`} onClick={() => scrollTo('diagnosis')}>
            <span className="nav-dot"></span>The Real Problem
          </a>
          <a className={`nav-link ${activeSection === 'stack' ? 'active' : ''}`} onClick={() => scrollTo('stack')}>
            <span className="nav-dot"></span>What to Learn
          </a>

          <div className="nav-section">System</div>
          <a className={`nav-link ${activeSection === 'schedule' ? 'active' : ''}`} onClick={() => scrollTo('schedule')}>
            <span className="nav-dot"></span>Daily Schedule
          </a>
          <a className={`nav-link ${activeSection === 'aimethod' ? 'active' : ''}`} onClick={() => scrollTo('aimethod')}>
            <span className="nav-dot"></span>AI Learning Method
          </a>
          <a className={`nav-link ${activeSection === 'memory' ? 'active' : ''}`} onClick={() => scrollTo('memory')}>
            <span className="nav-dot"></span>Never Forget
          </a>

          <div className="nav-section">Execution</div>
          <a className={`nav-link ${activeSection === 'weekplan' ? 'active' : ''}`} onClick={() => scrollTo('weekplan')}>
            <span className="nav-dot"></span>12-Week Plan
          </a>
          <a className={`nav-link ${activeSection === 'selflearn' ? 'active' : ''}`} onClick={() => scrollTo('selflearn')}>
            <span className="nav-dot"></span>Self-Learning Loop
          </a>
          <a className={`nav-link ${activeSection === 'confidence' ? 'active' : ''}`} onClick={() => scrollTo('confidence')}>
            <span className="nav-dot"></span>Build Confidence
          </a>

          <div className="nav-section">Tools</div>
          <a className={`nav-link ${activeSection === 'tracker' ? 'active' : ''}`} onClick={() => scrollTo('tracker')}>
            <span className="nav-dot"></span>Progress Tracker
          </a>
          <a className={`nav-link ${activeSection === 'winlog' ? 'active' : ''}`} onClick={() => scrollTo('winlog')}>
            <span className="nav-dot"></span>Win Log
          </a>
          <a className={`nav-link ${activeSection === 'notes' ? 'active' : ''}`} onClick={() => scrollTo('notes')}>
            <span className="nav-dot"></span>Concept Notes
          </a>
          <a className={`nav-link ${activeSection === 'resources' ? 'active' : ''}`} onClick={() => scrollTo('resources')}>
            <span className="nav-dot"></span>Resources
          </a>
        </nav>
        <div id="sidebar-footer">
          2–3 hrs/day · No burnout · No confusion<br />
          Built for your exact situation.
        </div>
      </aside>

      {/*  ════════════════ MAIN CONTENT ════════════════  */}
      <main id="main">

        {/*  PAGE HEADER  */}
        <div className="page-header" id="hero">
          <div className="header-eyebrow">Your Complete Learning System</div>
          <h1>From <span>Dependency</span> to<br />Confident Developer</h1>
          <p>You're not a beginner. You're in "dependency mode" — you can modify and ship things, but you haven't built the mental model of <em>why</em> things work. This system fixes exactly that.</p>
          <div className="header-stats">
            <div className="stat-item">
              <div className="stat-num">12</div>
              <div className="stat-label">Weeks structured plan</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">2–3h</div>
              <div className="stat-label">Per day, sustainable</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">1</div>
              <div className="stat-label">Focused tech track</div>
            </div>
            <div className="stat-item">
              <div className="stat-num">0</div>
              <div className="stat-label">Tutorials needed</div>
            </div>
          </div>
        </div>

        <div className="content">

          {/*  ══════════ PART 1: DIAGNOSIS ══════════  */}
          <section className="section fade-in" id="diagnosis">
            <div className="section-eyebrow">Part 1</div>
            <div className="section-title">Why you feel the way you feel</div>
            <div className="section-sub">Understanding the real problem is the first step. It's not talent. It's method.</div>

            <div className="card">
              <div className="card-title">🔍 The real diagnosis</div>
              <div className="highlight"><strong>Dependency mode</strong> means: you have exposure to code but not ownership of understanding. You've watched solutions built on YouTube, modified working code at your job with AI help. But you've never gone from <strong>blank screen → working thing → knowing why every single line exists.</strong></div>
              <p style={{ marginTop: '14px' }}>This creates a very specific set of symptoms:</p>
              <ul>
                <li>You can fix things but can't build from scratch</li>
                <li>You know what code looks like but forget syntax when the screen is blank</li>
                <li>You feel like an impostor even though you ship real work</li>
                <li>Learning feels like pouring water into a leaky bucket</li>
              </ul>
              <div className="highlight" style={{ marginTop: '14px' }}><strong>The fix is not more YouTube.</strong> It's a shift: passive watching → active building → explaining back. The goal of this entire system is one thing: make you able to open a blank file and build something real without help.</div>
            </div>

            <div className="two-col">
              <div className="card card-coral">
                <div className="card-title" style={{ color: 'var(--coral)' }}>❌ How you've been learning</div>
                <ul>
                  <li>Watch tutorial, copy code along</li>
                  <li>Paste error into AI, get fix</li>
                  <li>Modify working code at job with AI</li>
                  <li>Move on before it sticks</li>
                  <li>Forget most things within a week</li>
                </ul>
              </div>
              <div className="card card-teal">
                <div className="card-title" style={{ color: 'var(--teal)' }}>✓ How this system works</div>
                <ul>
                  <li>Learn tiny concept → build it alone immediately</li>
                  <li>Explain it back in plain words before moving on</li>
                  <li>Break the code on purpose, then fix it</li>
                  <li>Spaced repetition review: 1-3-7-21 days</li>
                  <li>Build something real every single week</li>
                </ul>
              </div>
            </div>
          </section>

          {/*  ══════════ PART 2: STACK ══════════  */}
          <section className="section fade-in" id="stack">
            <div className="section-eyebrow">Part 2</div>
            <div className="section-title">What to learn — and what to ignore</div>
            <div className="section-sub">The original roadmap listed 10+ technologies simultaneously. That list is what overwhelm feels like. Here's the truth:</div>

            <div className="card card-teal">
              <div className="card-title" style={{ color: 'var(--teal)' }}>The one-track rule</div>
              <div className="highlight"><strong>Your track: Node.js → Express → PostgreSQL → Authentication → REST APIs</strong><br /><br />That's it. Nothing else for the first 3 months. Not React. Not Docker. Not AWS. Not Redis. Those come after — and take days to pick up once you have the foundation.</div>
            </div>

            <div className="three-col" style={{ marginBottom: '16px' }}>
              <div className="metric-mini">
                <div className="metric-num" style={{ color: 'var(--teal)' }}>You</div>
                <div className="metric-label">Already have Python + SQL + MERN exposure. Node.js builds directly on what you know.</div>
              </div>
              <div className="metric-mini">
                <div className="metric-num" style={{ color: 'var(--amber)' }}>Jobs</div>
                <div className="metric-label">Backend Node roles have the most hiring for freshers to mid-level in Hyderabad / Bengaluru.</div>
              </div>
              <div className="metric-mini">
                <div className="metric-num" style={{ color: 'var(--blue)' }}>Logic</div>
                <div className="metric-label">Backend teaches you HOW the web works. Once you understand that, frontend is just buttons.</div>
              </div>
            </div>

            <div className="card">
              <div className="card-title">The complete sequence — in order, no skipping</div>
              <div className="timeline-item">
                <div className="tl-left"><div className="tl-dot" style={{ background: 'var(--blue)' }}></div><div className="tl-line"></div></div>
                <div className="tl-content">
                  <div className="tl-title" style={{ color: 'var(--blue)' }}>Step 1 — JavaScript fundamentals (not tutorials, just concepts)</div>
                  <div className="tl-desc">Variables, functions, arrays, objects, loops, callbacks, promises, async/await. You probably know 60% already. Learn the rest specifically. <em>2 weeks.</em></div>
                </div>
              </div>
              <div className="timeline-item">
                <div className="tl-left"><div className="tl-dot" style={{ background: 'var(--teal)' }}></div><div className="tl-line"></div></div>
                <div className="tl-content">
                  <div className="tl-title" style={{ color: 'var(--teal)' }}>Step 2 — Node.js core (no Express yet)</div>
                  <div className="tl-desc">How Node runs JS outside the browser, modules, reading files, http module. Build a raw server <strong>without Express.</strong> This teaches you what Express is actually doing for you. <em>1 week.</em></div>
                </div>
              </div>
              <div className="timeline-item">
                <div className="tl-left"><div className="tl-dot" style={{ background: 'var(--teal)' }}></div><div className="tl-line"></div></div>
                <div className="tl-content">
                  <div className="tl-title" style={{ color: 'var(--teal)' }}>Step 3 — Express.js</div>
                  <div className="tl-desc">Routes, middleware, req/res cycle, error handling. Build a complete CRUD API (no database yet — store in a JS array). <em>2 weeks.</em></div>
                </div>
              </div>
              <div className="timeline-item">
                <div className="tl-left"><div className="tl-dot" style={{ background: 'var(--amber)' }}></div><div className="tl-line"></div></div>
                <div className="tl-content">
                  <div className="tl-title" style={{ color: 'var(--amber)' }}>Step 4 — PostgreSQL + SQL</div>
                  <div className="tl-desc">You know SQL basics. Deepen into JOINs, foreign keys, indexes. Connect Postgres to your Express API. Replace the JS array from Step 3 with a real database. <em>2 weeks.</em></div>
                </div>
              </div>
              <div className="timeline-item">
                <div className="tl-left"><div className="tl-dot" style={{ background: 'var(--amber)' }}></div><div className="tl-line"></div></div>
                <div className="tl-content">
                  <div className="tl-title" style={{ color: 'var(--amber)' }}>Step 5 — Authentication (JWT + sessions)</div>
                  <div className="tl-desc">How user login works, password hashing with bcrypt, JWT tokens, protected routes, refresh tokens. One of the most common interview topics. <em>2 weeks.</em></div>
                </div>
              </div>
              <div className="timeline-item">
                <div className="tl-left"><div className="tl-dot" style={{ background: 'var(--coral)' }}></div><div className="tl-line"></div></div>
                <div className="tl-content">
                  <div className="tl-title" style={{ color: 'var(--coral)' }}>Step 6 — First real project (all combined)</div>
                  <div className="tl-desc">A task manager or blog API with full auth, database, CRUD, proper error handling. Deploy it. This is your portfolio proof. <em>3 weeks.</em></div>
                </div>
              </div>
              <div className="timeline-item">
                <div className="tl-left"><div className="tl-dot" style={{ background: 'var(--purple)' }}></div></div>
                <div className="tl-content">
                  <div className="tl-title" style={{ color: 'var(--purple)' }}>Step 7 — React (frontend layer)</div>
                  <div className="tl-desc">Learn React now because you understand the backend it talks to. Components, state, useEffect, fetch calls to your own API. You'll learn React 3x faster with this foundation. <em>3 weeks.</em></div>
                </div>
              </div>
            </div>
          </section>

          {/*  ══════════ PART 3: SCHEDULE ══════════  */}
          <section className="section fade-in" id="schedule">
            <div className="section-eyebrow">Part 3</div>
            <div className="section-title">Your daily schedule</div>
            <div className="section-sub">Don't just "study for 3 hours" — that leads to drifting and guilt. Use 3 structured blocks instead.</div>

            <div className="card">
              <div className="card-title">The 3-block system (weekdays after work)</div>
              <div className="schedule">
                <div className="schedule-row">
                  <div className="sched-time">Block 1<br />20 mins</div>
                  <div className="sched-content"><strong>Review.</strong> Open yesterday's notes or code. Re-read it. Ask: can I explain this concept in one sentence? If no, re-read only that concept. Nothing new. Just consolidation.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--teal)' }}>Block 2<br />60–80 mins</div>
                  <div className="sched-content"><strong>Build.</strong> The main session. Write code. No watching. No copy-paste from tutorial. Type everything yourself, even while reading a reference. When stuck, spend 15 minutes trying alone before asking AI.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time">Block 3<br />20–30 mins</div>
                  <div className="sched-content"><strong>Explain + log.</strong> Write 3–5 sentences: "Today I learned ___ . It works by ___. I was confused about ___ but then understood ___." This is the most important block. It creates memory.</div>
                </div>
              </div>
              <div className="success-box">Total: 100–130 mins. On exhausted days, do only Block 2 for 30 mins. Never zero.</div>
            </div>

            <div className="card">
              <div className="card-title">Weekend structure</div>
              <div className="schedule">
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--blue)' }}>Saturday<br />2–3 hrs</div>
                  <div className="sched-content"><strong>Deep build session.</strong> Work on the current week's project. This is when you do the hard thinking. Go deeper on one concept. Look at docs, not tutorials. Break things on purpose and debug.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time">Sunday<br />1 hr</div>
                  <div className="sched-content"><strong>Weekly review + rest.</strong> Spend 30 mins reviewing the week's notes. Write what you now understand that you didn't on Monday. Then stop. Sunday afternoon is rest. No screen guilt.</div>
                </div>
              </div>
              <div className="warning-box">Do NOT learn Sunday evening. Your brain needs unstructured time to consolidate what it learned. This isn't laziness — it's how memory actually works.</div>
            </div>

            <div className="two-col">
              <div className="card">
                <div className="card-title">Burnout prevention rules</div>
                <div className="check-row"><span className="check-icon">🛑</span><span>Stop at your scheduled end time even if mid-task</span></div>
                <div className="check-row"><span className="check-icon">🛑</span><span>Never cancel social plans for "extra learning"</span></div>
                <div className="check-row"><span className="check-icon">🛑</span><span>No comparison to "people coding 8 hrs/day"</span></div>
                <div className="check-row"><span className="check-icon">🛑</span><span>If you miss 2 days, just restart — no self-punishment</span></div>
              </div>
              <div className="card">
                <div className="card-title">Signs you're learning right</div>
                <div className="check-row"><span className="check-icon" style={{ color: 'var(--teal)' }}>✓</span><span>You can explain what you built to a non-technical friend</span></div>
                <div className="check-row"><span className="check-icon" style={{ color: 'var(--teal)' }}>✓</span><span>You got stuck and solved it yourself</span></div>
                <div className="check-row"><span className="check-icon" style={{ color: 'var(--teal)' }}>✓</span><span>Your code broke and you understood why</span></div>
                <div className="check-row"><span className="check-icon" style={{ color: 'var(--teal)' }}>✓</span><span>You deleted your code and rewrote it cleaner</span></div>
              </div>
            </div>
          </section>

          {/*  ══════════ PART 4: AI METHOD ══════════  */}
          <section className="section fade-in" id="aimethod">
            <div className="section-eyebrow">Part 4 — Most Important</div>
            <div className="section-title">How to use AI to learn (not cheat)</div>
            <div className="section-sub">AI is making you dependent right now. But used correctly, it's the best learning tutor ever built. The difference is <em>when</em> you use it and <em>what you ask.</em></div>

            <div className="card card-amber">
              <div className="card-title" style={{ color: 'var(--amber)' }}>⏱ The 15-minute rule</div>
              <div className="highlight highlight-amber"><strong>Before asking AI anything: try for 15 minutes alone.</strong> Read the error message carefully. Re-read your notes. Try one thing. Try another. If still stuck — THEN use AI. But ask it differently than you do now.</div>
              <p style={{ marginTop: '12px' }}>Why? Because the struggle IS the learning. The moment you get stuck and find your own way out, that concept is locked in. It stops being borrowed knowledge and becomes yours.</p>
            </div>

            <div className="card">
              <div className="card-title">Wrong vs right AI prompts</div>
              <div className="wrong-card">
                <div className="wr-label wrong-label">❌ Wrong — gets you code, not understanding</div>
                <div className="prompt-box" style={{ background: 'rgba(0,0,0,.3)' }}>Write me a Node.js Express API with JWT authentication</div>
                <div className="wr-desc">This gives you code you didn't write and don't understand. You copy it, it works, you learn nothing. Next week you'll need AI to fix it again.</div>
              </div>

              <div className="right-card">
                <div className="wr-label right-label">✓ Right — teaches the concept, you write the code</div>
                <div className="prompt-box" style={{ background: 'rgba(0,0,0,.3)' }}>I want to understand how JWT authentication works conceptually. Explain what a JWT token contains, why it's signed, and how the server verifies it — without writing any code. Use a simple analogy.</div>
                <button className="copy-btn" onClick={(e) => copyPrompt(e, "I want to understand how JWT authentication works conceptually. Explain what a JWT token contains, why it's signed, and how the server verifies it — without writing any code. Use a simple analogy.")}>📋 Copy this prompt</button>
                <div className="wr-desc" style={{ marginTop: '8px' }}>Now you understand it. Then you write the code yourself. You'll remember it because you built the mental model first.</div>
              </div>

              <div className="right-card">
                <div className="wr-label right-label">✓ Right — use AI to check your understanding</div>
                <div className="prompt-box" style={{ background: 'rgba(0,0,0,.3)' }}>I just wrote this authentication middleware. Can you tell me if my understanding is correct without changing the code — just explain what I got right or wrong conceptually?{"\n\n"}[paste your code]</div>
                <button className="copy-btn" onClick={(e) => copyPrompt(e, "I just wrote this authentication middleware. Can you tell me if my understanding is correct without changing the code — just explain what I got right or wrong conceptually?\n\n[paste your code]")}>📋 Copy this prompt</button>
              </div>

              <div className="right-card">
                <div className="wr-label right-label">✓ Right — AI as the Feynman checker</div>
                <div className="prompt-box" style={{ background: 'rgba(0,0,0,.3)' }}>I'm going to explain how middleware works in Express in my own words. Tell me what I get wrong:{"\n\n"}"Middleware is a function that runs between the request coming in and the response going out. It has access to req and res. If I call next(), it moves to the next middleware or route handler. If I don't call next() and don't send a response, the request just hangs."</div>
                <button className="copy-btn" onClick={(e) => copyPrompt(e, "I'm going to explain how middleware works in Express in my own words. Tell me what I get wrong:\n\n\"Middleware is a function that runs between the request coming in and the response going out. It has access to req and res. If I call next(), it moves to the next middleware or route handler. If I don't call next() and don't send a response, the request just hangs.\"")}>📋 Copy this prompt</button>
              </div>
            </div>

            <div className="card">
              <div className="card-title">The 5 AI learning roles — click each to expand</div>

              <div className="accordion">
                <div className="accordion-header" onClick={toggleAcc}>
                  <span>Role 1 — The concept explainer (use BEFORE writing any code)</span>
                  <span className="acc-arrow">▼</span>
                </div>
                <div className="accordion-body">
                  <p><strong style={{ color: 'var(--teal)' }}>When:</strong> Before you start any new topic. Ask AI to explain using an analogy, to explain it like you're 12, and to explain what problem this concept solves. When you understand the "why", the "how" makes sense naturally.</p>
                  <div className="prompt-label">Template prompt</div>
                  <div className="prompt-box">Explain what a database index is. Explain why it exists — what was slow without it? Use a real-world analogy. Don't write any SQL yet.</div>
                  <button className="copy-btn" onClick={(e) => copyPrompt(e, "Explain what a database index is. Explain why it exists — what was slow without it? Use a real-world analogy. Don't write any SQL yet.")}>📋 Copy</button>
                </div>
              </div>

              <div className="accordion">
                <div className="accordion-header" onClick={toggleAcc}>
                  <span>Role 2 — The rubber duck debugger (use AFTER 15 min solo struggle)</span>
                  <span className="acc-arrow">▼</span>
                </div>
                <div className="accordion-body">
                  <p><strong style={{ color: 'var(--teal)' }}>When:</strong> After your 15-minute solo attempt. Don't just paste the error and say "fix this". Describe what you expected, what actually happened, and what you've tried. This forces you to diagnose. Often you'll spot the bug mid-explanation.</p>
                  <div className="prompt-label">Template prompt</div>
                  <div className="prompt-box">I'm getting "Cannot read properties of undefined (reading 'id')" on line 24. I expected req.user to have an id after my auth middleware runs. I already checked that the middleware is in the right order and the token is valid. What concept am I misunderstanding?</div>
                  <button className="copy-btn" onClick={(e) => copyPrompt(e, "I'm getting \"Cannot read properties of undefined (reading 'id')\" on line 24. I expected req.user to have an id after my auth middleware runs. I already checked that the middleware is in the right order and the token is valid. What concept am I misunderstanding?")}>📋 Copy</button>
                </div>
              </div>

              <div className="accordion">
                <div className="accordion-header" onClick={toggleAcc}>
                  <span>Role 3 — The quiz master (use BEFORE moving to next topic)</span>
                  <span className="acc-arrow">▼</span>
                </div>
                <div className="accordion-body">
                  <p><strong style={{ color: 'var(--teal)' }}>When:</strong> After you think you understand a topic. Ask AI to quiz you — not multiple choice, but questions that require you to explain or predict. This is spaced repetition happening in real time.</p>
                  <div className="prompt-label">Template prompt</div>
                  <div className="prompt-box">I just learned about Express middleware. Quiz me on it — ask me 5 questions that test whether I truly understand it, not just whether I memorized syntax. After I answer each one, tell me what I got wrong.</div>
                  <button className="copy-btn" onClick={(e) => copyPrompt(e, "I just learned about Express middleware. Quiz me on it — ask me 5 questions that test whether I truly understand it, not just whether I memorized syntax. After I answer each one, tell me what I got wrong.")}>📋 Copy</button>
                </div>
              </div>

              <div className="accordion">
                <div className="accordion-header" onClick={toggleAcc}>
                  <span>Role 4 — The code reviewer (use AFTER building yourself)</span>
                  <span className="acc-arrow">▼</span>
                </div>
                <div className="accordion-body">
                  <p><strong style={{ color: 'var(--teal)' }}>When:</strong> After you've built something yourself — even if it's ugly or incomplete. Write the code first. Then ask AI to review it. Ask specifically for what a senior developer would say, what patterns you violated, what could be cleaner.</p>
                  <div className="prompt-label">Template prompt</div>
                  <div className="prompt-box">I wrote this Express route handler myself. Review it like a senior backend dev would in a code review. Tell me: what's wrong with the error handling, what security issues exist, and what would make this more maintainable. Don't rewrite it — just explain the issues.{"\n\n"}[paste your code]</div>
                  <button className="copy-btn" onClick={(e) => copyPrompt(e, "I wrote this Express route handler myself. Review it like a senior backend dev would in a code review. Tell me: what's wrong with the error handling, what security issues exist, and what would make this more maintainable. Don't rewrite it — just explain the issues.\n\n[paste your code]")}>📋 Copy</button>
                </div>
              </div>

              <div className="accordion">
                <div className="accordion-header" onClick={toggleAcc}>
                  <span>Role 5 — The project idea generator (use after completing a topic)</span>
                  <span className="acc-arrow">▼</span>
                </div>
                <div className="accordion-body">
                  <p><strong style={{ color: 'var(--teal)' }}>When:</strong> After finishing a topic cluster, ask AI for a project that uses only what you've learned. Be specific about constraints — this prevents it from suggesting things beyond your level that will frustrate you.</p>
                  <div className="prompt-label">Template prompt</div>
                  <div className="prompt-box">I know: Node.js, Express routes, middleware, PostgreSQL CRUD with pg library, and basic JWT auth. Suggest one small project I can build in a week that uses all of these, is useful and real (not a todo app), and doesn't require anything I haven't learned yet.</div>
                  <button className="copy-btn" onClick={(e) => copyPrompt(e, "I know: Node.js, Express routes, middleware, PostgreSQL CRUD with pg library, and basic JWT auth. Suggest one small project I can build in a week that uses all of these, is useful and real (not a todo app), and doesn't require anything I haven't learned yet.")}>📋 Copy</button>
                </div>
              </div>
            </div>
          </section>

          {/*  ══════════ PART 5: MEMORY ══════════  */}
          <section className="section fade-in" id="memory">
            <div className="section-eyebrow">Part 5</div>
            <div className="section-title">How to make things stick forever</div>
            <div className="section-sub">Forgetting is not a memory problem — it's a review-timing problem. Your brain drops information at a predictable rate. Review just before you forget.</div>

            <div className="card">
              <div className="card-title">The 1-3-7-21 review rule</div>
              <div className="schedule">
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--blue)' }}>Day 1</div>
                  <div className="sched-content">Write it in your notes in your own words. (Block 3 of your daily schedule.)</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--teal)' }}>Day 3</div>
                  <div className="sched-content">Without looking at notes, try to explain the concept aloud or from memory. Then check your notes for gaps.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--amber)' }}>Day 7</div>
                  <div className="sched-content">Build a mini-thing that uses this concept. Even 10 lines. Doesn't need to be a project — just prove you can use it.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--coral)' }}>Day 21</div>
                  <div className="sched-content">Use the concept in a larger project context. By now it should feel familiar. If not, repeat Day 3.</div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Your concept note template</div>
              <p style={{ marginBottom: '12px' }}>For every new concept you learn, fill in this template. The "why it exists" and "what confused me" sections are the most valuable — these are what YouTube never tells you.</p>
              <div className="prompt-box">TOPIC: [name, e.g. "Express Middleware"]{"\n"}DATE: [when you learned it]{"\n\n"}WHAT IT IS (one sentence, plain English):{"\n\n\n"}WHY IT EXISTS (what problem it solves):{"\n\n\n"}HOW IT WORKS (the mental model, no jargon):{"\n\n\n"}CODE EXAMPLE (simplest version I wrote myself):{"\n\n\n"}WHAT CONFUSED ME AT FIRST:{"\n\n\n"}HOW I UNDERSTAND IT NOW:</div>
              <button className="copy-btn" onClick={(e) => copyPrompt(e, NOTE_TEMPLATE.replace('[date]', new Date().toLocaleDateString('en-IN')))}>📋 Copy template</button>
            </div>

            <div className="card">
              <div className="card-title">The Feynman technique — your most powerful tool</div>
              <div className="two-col">
                <div className="technique-step" style={{ background: 'var(--blue-bg)', border: '1px solid var(--blue-d)', borderRadius: 'var(--radius)', padding: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--blue)', marginBottom: '6px' }}>Step 1</div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text)', marginBottom: '4px' }}>Learn it</div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text2)', lineHeight: '1.6' }}>Read, study, build with the concept. Use your normal learning block.</div>
                </div>
                <div className="technique-step" style={{ background: 'var(--teal-bg)', border: '1px solid var(--teal-d)', borderRadius: 'var(--radius)', padding: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--teal)', marginBottom: '6px' }}>Step 2</div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text)', marginBottom: '4px' }}>Explain to a 12-year-old</div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text2)', lineHeight: '1.6' }}>Write the explanation with zero technical jargon. If you can't, you don't understand it yet — go back.</div>
                </div>
                <div className="technique-step" style={{ background: 'var(--amber-bg)', border: '1px solid var(--amber-d)', borderRadius: 'var(--radius)', padding: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--amber)', marginBottom: '6px' }}>Step 3</div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text)', marginBottom: '4px' }}>Find your gaps</div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text2)', lineHeight: '1.6' }}>Where did your explanation break down or get fuzzy? That's exactly what you don't understand. Study only that part.</div>
                </div>
                <div className="technique-step" style={{ background: 'var(--coral-bg)', border: '1px solid var(--coral-d)', borderRadius: 'var(--radius)', padding: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--coral)', marginBottom: '6px' }}>Step 4</div>
                  <div style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text)', marginBottom: '4px' }}>Simplify with analogy</div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text2)', lineHeight: '1.6' }}>Rewrite even simpler. Use a real-world analogy. When you can do this, you own the concept.</div>
                </div>
              </div>
              <div className="highlight" style={{ marginTop: '16px' }}><strong>AI Feynman trick:</strong> Paste your explanation into AI and say "I'm going to explain X. Tell me where my explanation breaks down or is technically wrong." Instant Feynman feedback.</div>
            </div>
          </section>

          {/*  ══════════ PART 6: 12-WEEK PLAN ══════════  */}
          <section className="section fade-in" id="weekplan">
            <div className="section-eyebrow">Part 6</div>
            <div className="section-title">Week-by-week plan (12 weeks)</div>
            <div className="section-sub">Exact. Not "learn Node.js" but what to do each week, what to build, and how you'll know when you're done. Click any week to expand.</div>

            {/*  MONTH 1  */}
            <div className="phase-header phase-blue">
              <div>
                <div className="phase-num">Month 1</div>
                <div className="phase-title">JavaScript foundations + Node basics</div>
                <div className="phase-period">Weeks 1–4 · Build confidence with the language first</div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Week 1 — JavaScript mental models</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-blue">2–3 hrs/day</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--blue-bg2)', color: 'var(--blue)' }}>📌</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Topics this week:</strong>
                    <p style={{ marginTop: '4px' }}>Functions as values (callbacks), arrow functions, array methods (map/filter/reduce), destructuring, spread/rest operators. These appear in every piece of Node.js code — not knowing them is precisely why syntax feels slippery when you stare at a blank file.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build (daily project):</strong>
                    <p style={{ marginTop: '4px' }}>A simple expense calculator in plain JS. No frameworks, no HTML — just a .js file run with Node. Takes an array of expenses, filters by category, totals them. Write every single line yourself, typing from scratch.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--amber-bg2)', color: 'var(--amber)' }}>✅</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Done when:</strong>
                    <p style={{ marginTop: '4px' }}>You can write a function that takes an array, filters it, transforms each item, and returns a total — without looking anything up. Close every tab, blank file, 15 minutes.</p>
                  </div>
                </div>
                <div className="highlight highlight-blue"><strong>AI prompt for this week:</strong> "I'm learning JavaScript array methods. Explain map, filter, and reduce to me like I'm a complete beginner. Use a real-world example (not numbers — something like a list of restaurant orders). After you explain, ask me to explain it back to you."</div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Week 2 — Async JavaScript (the most important concept)</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-blue">Critical</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--blue-bg2)', color: 'var(--blue)' }}>📌</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Topics this week:</strong>
                    <p style={{ marginTop: '4px' }}>What asynchronous means and why JS needs it. The event loop (mental model only — not implementation). Callbacks → Promises → async/await. Error handling with try/catch. This is the #1 thing that confuses beginners and the #1 thing interviewers test.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build:</strong>
                    <p style={{ marginTop: '4px' }}>Write the same "fetch weather data" flow three ways: with callbacks, with .then() promises, with async/await. Run all three. They do the exact same thing. Understanding this transforms your relationship with JS forever.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--amber-bg2)', color: 'var(--amber)' }}>✅</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Done when:</strong>
                    <p style={{ marginTop: '4px' }}>You can explain to a friend — without any code — why JavaScript needs async/await. And you can write an async function that calls an API, handles success, and handles errors.</p>
                  </div>
                </div>
                <div className="highlight highlight-blue"><strong>AI prompt for this week:</strong> "I want to understand the JavaScript event loop. Don't show me code yet. Explain what would happen if JavaScript was synchronous — what would go wrong in a browser? Then explain what the event loop is solving."</div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Week 3 — Node.js without Express</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-blue">Foundation</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--blue-bg2)', color: 'var(--blue)' }}>📌</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Topics:</strong>
                    <p style={{ marginTop: '4px' }}>How Node.js runs. The built-in http module. Reading/writing files with fs. The module system (require/exports/import). Environment variables with dotenv. NPM basics (init, install, package.json, scripts).</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build:</strong>
                    <p style={{ marginTop: '4px' }}>A raw HTTP server using ONLY Node's built-in http module — zero Express. Handle GET /users (return JSON array) and GET /users/1 (return one user). Read data from a .json file. This will feel painful. That pain is the lesson.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--amber-bg2)', color: 'var(--amber)' }}>✅</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Done when:</strong>
                    <p style={{ marginTop: '4px' }}>Your raw server works AND you can list at least 5 things Express does that you had to write manually. Now you're ready to appreciate Express properly.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Week 4 — Express.js fundamentals</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-blue">Core skill</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--blue-bg2)', color: 'var(--blue)' }}>📌</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Topics:</strong>
                    <p style={{ marginTop: '4px' }}>Express routing, the middleware chain, req.body / req.params / req.query, HTTP status codes, error handling middleware (the 4-argument version). Rebuild your Week 3 raw server in Express — notice how short it becomes.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build:</strong>
                    <p style={{ marginTop: '4px' }}>Complete CRUD REST API for "books": GET all, GET one, POST create, PUT update, DELETE remove. Store in a JS array for now. Test every route with Postman or Thunder Client. Proper status codes (201 for create, 404 for not found, etc). A custom error handler at the bottom of the file.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--amber-bg2)', color: 'var(--amber)' }}>✅</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Done when:</strong>
                    <p style={{ marginTop: '4px' }}>You can build this entire CRUD API from a blank file, from memory, in under 30 minutes. Time yourself. If you can't, spend another day on Week 4 before moving forward.</p>
                  </div>
                </div>
              </div>
            </div>

            {/*  MONTH 2  */}
            <div className="phase-header phase-teal" style={{ marginTop: '32px' }}>
              <div>
                <div className="phase-num">Month 2</div>
                <div className="phase-title">Database + Authentication</div>
                <div className="phase-period">Weeks 5–8 · The skills that actually get you hired</div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Week 5 — PostgreSQL thinking</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-teal">Database</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>📌</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Topics:</strong>
                    <p style={{ marginTop: '4px' }}>Install Postgres locally. Tables, data types, primary keys, foreign keys. SQL deeper: SELECT with WHERE/ORDER/LIMIT, INSERT, UPDATE, DELETE, INNER JOIN, LEFT JOIN. You know SQL basics — this week go deep on JOINs and foreign keys, which are the hardest part and what interviews always test.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build:</strong>
                    <p style={{ marginTop: '4px' }}>Design a blog database schema: users table, posts table, comments table. Write the SQL to create them with proper foreign keys. Write queries: get all posts by a user, get all comments on a post with the commenter's name. Use psql or TablePlus — no Node code yet.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Week 6 — Connect Express to PostgreSQL</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-teal">Integration</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>📌</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Topics:</strong>
                    <p style={{ marginTop: '4px' }}>The pg library (node-postgres). Connection pools and why you need them. Running parameterized queries from Node. SQL injection — why you NEVER concatenate user input into SQL strings. Optional: Prisma ORM as a cleaner alternative.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build:</strong>
                    <p style={{ marginTop: '4px' }}>Take your Week 4 books API. Replace the JS array with a real PostgreSQL database. All 5 CRUD routes now read/write to the actual database. Test with Postman. Restart the server — data should still be there. That moment when it persists is a big deal.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Week 7 — Authentication (the big one)</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-teal">Most asked in interviews</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>📌</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Topics:</strong>
                    <p style={{ marginTop: '4px' }}>Password hashing with bcrypt (never store plain passwords — understand why). JWT: what a token contains (header, payload, signature), why it's signed, how the server verifies it without storing anything. Writing the auth middleware. Protected vs public routes. Token expiry and refresh tokens (concept only).</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build:</strong>
                    <p style={{ marginTop: '4px' }}>Add auth to your books API. POST /register (hash password, save user to DB). POST /login (verify password, return JWT). GET /books should now require a valid JWT in the Authorization header. Write the middleware yourself — don't copy it from anywhere.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--amber-bg2)', color: 'var(--amber)' }}>✅</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Done when:</strong>
                    <p style={{ marginTop: '4px' }}>You can explain the entire auth flow — what happens at register, what happens at login, what the middleware checks — without looking at your code. Draw it on paper if you have to.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Week 8 — Error handling + professional patterns</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-teal">Pro quality</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>📌</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Topics:</strong>
                    <p style={{ marginTop: '4px' }}>Input validation with express-validator or Zod. Consistent error response format. The async error wrapper pattern (why you need it). Environment-based config (dev vs prod). Basic security headers with helmet. This is what separates amateur from professional code.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--teal-bg2)', color: 'var(--teal)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build:</strong>
                    <p style={{ marginTop: '4px' }}>Add proper validation and error handling to everything you've built so far. Every route validates its inputs. Every error returns a consistent JSON format. The server should never crash on bad data. Try breaking it deliberately — send empty bodies, invalid IDs, wrong data types. It should handle all of them gracefully.</p>
                  </div>
                </div>
              </div>
            </div>

            {/*  MONTH 3  */}
            <div className="phase-header phase-coral" style={{ marginTop: '32px' }}>
              <div>
                <div className="phase-num">Month 3</div>
                <div className="phase-title">Real project + React layer</div>
                <div className="phase-period">Weeks 9–12 · Portfolio-ready output</div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Weeks 9–10 — Your first real project (backend)</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-coral">Portfolio piece</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--coral-bg2)', color: 'var(--coral)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build (choose one):</strong>
                    <p style={{ marginTop: '4px' }}><strong style={{ color: 'var(--text)' }}>Option A:</strong> Job application tracker API — users log applications with company, role, status, notes. Filter by status. Full auth, CRUD, proper schema.<br /><br /><strong style={{ color: 'var(--text)' }}>Option B:</strong> Personal finance tracker API — log income/expenses, filter by date/category, get monthly summaries. Full auth, CRUD.<br /><br />Both use everything from Months 1–2. Write a proper README. Push to GitHub with a clear commit history.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--amber-bg2)', color: 'var(--amber)' }}>✅</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Done when:</strong>
                    <p style={{ marginTop: '4px' }}>You can explain every single line of code to an interviewer. You didn't copy anything from any tutorial. The README explains what it does and how to run it locally.</p>
                  </div>
                </div>
                <div className="warning-box">This is the line between "someone who has watched tutorials" and "someone who can build things." It will be harder than you expect. Stay with it.</div>
              </div>
            </div>

            <div className="week-block">
              <div className="week-header" onClick={toggleWeek}>
                <span className="week-label">Weeks 11–12 — React (frontend for your project)</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="week-badge tag-coral">Full stack</span>
                  <span className="week-arrow">▼</span>
                </div>
              </div>
              <div className="week-body">
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--coral-bg2)', color: 'var(--coral)' }}>📌</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Topics:</strong>
                    <p style={{ marginTop: '4px' }}>Components, props, state with useState, effects with useEffect, forms, fetching from your own API. You're learning React as a layer on top of a backend you built — this is massively more effective than learning React in isolation.</p>
                  </div>
                </div>
                <div className="concept-row">
                  <div className="concept-icon" style={{ background: 'var(--coral-bg2)', color: 'var(--coral)' }}>🔨</div>
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--text)' }}>Build:</strong>
                    <p style={{ marginTop: '4px' }}>A simple React frontend for your Weeks 9–10 project. Login page, main list page, add-new form. Connect to your API. Deploy the backend on Railway (free) and frontend on Vercel (free). You now have a live, shareable URL.</p>
                  </div>
                </div>
                <div className="success-box">After Week 12, you have: a live full-stack app, a GitHub with real commits, and the ability to build from scratch. That's enough for a strong interview at ₹40–50k roles.</div>
              </div>
            </div>
          </section>

          {/*  ══════════ PART 7: SELF-LEARNING ══════════  */}
          <section className="section fade-in" id="selflearn">
            <div className="section-eyebrow">Part 7</div>
            <div className="section-title">How to learn anything independently</div>
            <div className="section-sub">When you have no tutorial, no course, no guide — this is the exact loop to follow for any new concept.</div>

            <div className="card">
              <div className="card-title">The self-learning loop</div>
              <div className="schedule">
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--blue)' }}>Step 1</div>
                  <div className="sched-content"><strong>Ask AI to explain the concept only — no code.</strong> "What is Redis? What problem does it solve? What are the 3 most common things it's used for?" Read it. Form a mental model before touching anything.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--teal)' }}>Step 2</div>
                  <div className="sched-content"><strong>Read the official docs — just the quickstart.</strong> Official docs are better than any tutorial. For Node/Express/Postgres they are excellent. AI gets things slightly wrong sometimes; docs don't. Just the "getting started" section.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--amber)' }}>Step 3</div>
                  <div className="sched-content"><strong>Write the smallest possible working example yourself.</strong> Put the docs aside. Write it from memory of what you just read. It will be broken. Fix it. This is the actual learning moment.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--coral)' }}>Step 4</div>
                  <div className="sched-content"><strong>Break it on purpose.</strong> Delete a line. Change a value. Comment something out. What broke? Why? This teaches you what every line does better than any tutorial ever could.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--purple)' }}>Step 5</div>
                  <div className="sched-content"><strong>Apply it to something real.</strong> Add it to your current project or build a 50-line script that uses it in context. Isolated demos don't stick. Real usage does.</div>
                </div>
                <div className="schedule-row">
                  <div className="sched-time" style={{ color: 'var(--green)' }}>Step 6</div>
                  <div className="sched-content"><strong>Write your concept note.</strong> Fill in the template from Part 5. Done. You now own this concept permanently.</div>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-title">How to read error messages (most people skip this)</div>
              <div className="two-col">
                <div style={{ background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--blue)', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: '8px' }}>1. Error type</div>
                  <p>TypeError, SyntaxError, ReferenceError — each tells you a different category of problem before you even read the message.</p>
                </div>
                <div style={{ background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--teal)', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: '8px' }}>2. Error message</div>
                  <p>"Cannot read properties of undefined" — something is undefined that you expected to have a value. Read this sentence carefully.</p>
                </div>
                <div style={{ background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--amber)', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: '8px' }}>3. Stack trace</div>
                  <p>Find the TOP line that mentions YOUR file (not node_modules). That's where the problem actually is.</p>
                </div>
                <div style={{ background: 'var(--bg4)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--coral)', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: '8px' }}>4. Ask yourself</div>
                  <p>What did I expect to happen? What actually happened? Write it out in words before searching for a solution.</p>
                </div>
              </div>
              <div className="highlight" style={{ marginTop: '16px' }}><strong>AI error prompt (after 15-min solo attempt):</strong> "I got this error: [paste error]. I expected [what you thought]. My relevant code is [paste only the relevant function]. Don't give me the solution — tell me what concept I'm misunderstanding."</div>
            </div>
          </section>

          {/*  ══════════ PART 8: CONFIDENCE ══════════  */}
          <section className="section fade-in" id="confidence">
            <div className="section-eyebrow">Part 8</div>
            <div className="section-title">Rebuild your confidence systematically</div>
            <div className="section-sub">Confidence is low not because you're bad — but because you've never had clear proof you can build alone. The fix is deliberate small wins.</div>

            <div className="card card-teal">
              <div className="card-title" style={{ color: 'var(--teal)' }}>The blank-file exercise (do this weekly)</div>
              <p>Every Sunday after your weekly review: pick one small thing you learned this week. Close every tab, close AI, open a blank file. Build it from memory. It will be hard. It will be incomplete. That's fine.</p>
              <div className="success-box" style={{ marginTop: '12px' }}>This is not a test. Every time you successfully build something from blank — even something small — your brain registers: <em>"I did that. Without help."</em> That's how real confidence accumulates.</div>
            </div>

            <div className="card">
              <div className="card-title">Using AI at your current job — doing it right</div>
              <p>You mentioned building a website at work with AI help. Here's how to make that work count as learning:</p>
              <div className="check-row" style={{ marginTop: '12px' }}><span className="check-icon" style={{ color: 'var(--teal)' }}>✓</span><span>When AI writes code for you, <strong>spend 5 minutes reading every line</strong> and ask "why is this line here?"</span></div>
              <div className="check-row"><span className="check-icon" style={{ color: 'var(--teal)' }}>✓</span><span>If you don't understand a line, ask AI: "Explain only this specific line to me"</span></div>
              <div className="check-row"><span className="check-icon" style={{ color: 'var(--teal)' }}>✓</span><span>After using AI-generated code that worked, try rewriting it yourself from scratch later that evening</span></div>
              <div className="check-row"><span className="check-icon" style={{ color: 'var(--teal)' }}>✓</span><span>Note every new pattern you see at work and look it up — your job is a free real-world learning lab</span></div>
              <div className="warning-box" style={{ marginTop: '10px' }}>Using AI at work is completely fine — even senior devs do it. The problem is accepting code you don't understand without investigating it. That's the one habit to break.</div>
            </div>
          </section>

          {/*  ══════════ PROGRESS TRACKER ══════════  */}
          <section className="section fade-in" id="tracker">
            <div className="section-eyebrow">Interactive Tool</div>
            <div className="section-title">Progress tracker</div>
            <div className="section-sub">Track your weeks as you complete them. Data saved in your browser.</div>

            <div className="card">
              <div id="tracker-content">
                {months.map(m => {
                  const done = m.weeks.filter(w => progress[w]).length;
                  const pct = Math.round((done / m.weeks.length) * 100);
                  return (
                    <div key={m.name} className="progress-track">
                      <div className="progress-label">
                        <span className="progress-name" style={{ color: colorMap[m.color] }}>{m.name}</span>
                        <span className="progress-pct">{done}/{m.weeks.length} weeks · {pct}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${pct}%`, background: colorMap[m.color] }}></div>
                      </div>
                      <div className="week-checkboxes" style={{ marginTop: '10px' }}>
                        {m.weeks.map(w => {
                          const wd = weekData[w - 1];
                          const done2 = !!progress[w];
                          return (
                            <div key={w} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                              <div
                                className={`week-cb ${done2 ? 'done' : ''}`}
                                onClick={() => toggleWeekDone(w)}
                                style={done2 ? { background: bgMap[m.color], borderColor: colorMap[m.color], color: colorMap[m.color] } : {}}
                                title={`Week ${w}: ${wd.title}`}
                              >
                                {done2 ? '✓' : `W${w}`}
                              </div>
                              <div className="week-cb-label" style={{ fontSize: '10px', color: 'var(--text3)', maxWidth: '50px', textAlign: 'center', lineHeight: '1.2' }}>
                                {wd.title}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/*  ══════════ WIN LOG ══════════  */}
          <section className="section fade-in" id="winlog">
            <div className="section-eyebrow">Interactive Tool</div>
            <div className="section-title">Win log</div>
            <div className="section-sub">Record every time you solve something yourself. On bad days, open this. The evidence is here.</div>

            <div className="card">
              <p style={{ fontSize: '13px', color: 'var(--text2)', marginBottom: '12px' }}>Add a win (anything you figured out, fixed, or built without copying):</p>
              <div id="win-input-wrap">
                <input
                  id="win-input"
                  type="text"
                  placeholder="e.g. Built an Express route from memory without looking anything up"
                  value={winInput}
                  onChange={(e) => setWinInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') addWin(); }}
                />
                <button id="win-btn" onClick={addWin}>+ Add win</button>
              </div>
              
              <div id="wins-list">
                {wins.length > 0 && wins.slice().reverse().map((w, index) => {
                  const originalIndex = wins.length - 1 - index;
                  return (
                    <div key={originalIndex} className="win-item">
                      <span className="win-date">{w.date}</span>
                      <span className="win-text">{w.text}</span>
                      <span className="win-delete" onClick={() => deleteWin(originalIndex)}>×</span>
                    </div>
                  );
                })}
              </div>

              {wins.length === 0 && (
                <div id="no-wins" style={{ fontSize: '13px', color: 'var(--text3)', textAlign: 'center', padding: '20px 0' }}>
                  No wins logged yet. Your first one is waiting.
                </div>
              )}
            </div>
          </section>

          {/*  ══════════ CONCEPT NOTES ══════════  */}
          <section className="section fade-in" id="notes">
            <div className="section-eyebrow">Interactive Tool</div>
            <div className="section-title">Concept notes</div>
            <div className="section-sub">Write your concept notes here. Data is saved in your browser automatically.</div>

            <div className="card">
              <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
                <input
                  id="note-topic"
                  type="text"
                  placeholder="Topic name (e.g. JWT Authentication)"
                  value={noteTopic}
                  onChange={(e) => setNoteTopic(e.target.value)}
                  style={{ flex: '1', minWidth: '200px', background: 'var(--bg4)', border: '1px solid var(--border2)', borderRadius: 'var(--radius)', padding: '10px 14px', color: 'var(--text)', fontFamily: 'var(--font-body)', fontSize: '14px', outline: 'none' }}
                />
                <button 
                  onClick={newNote} 
                  onMouseEnter={() => setIsNewHover(true)}
                  onMouseLeave={() => setIsNewHover(false)}
                  style={{ 
                    padding: '10px 18px', 
                    background: isNewHover ? 'var(--blue)' : 'var(--blue-bg)', 
                    border: '1px solid var(--blue-d)', 
                    color: isNewHover ? 'var(--bg)' : 'var(--blue)', 
                    borderRadius: 'var(--radius)', 
                    cursor: 'pointer', 
                    fontSize: '13px', 
                    fontWeight: '600', 
                    fontFamily: 'var(--font-display)', 
                    whiteSpace: 'nowrap', 
                    transition: 'all .2s' 
                  }}
                >
                  New note
                </button>
                <button 
                  onClick={loadNoteTemplate} 
                  onMouseEnter={() => setIsLoadHover(true)}
                  onMouseLeave={() => setIsLoadHover(false)}
                  style={{ 
                    padding: '10px 18px', 
                    background: 'var(--bg4)', 
                    border: `1px solid ${isLoadHover ? 'var(--teal)' : 'var(--border2)'}`, 
                    color: isLoadHover ? 'var(--teal)' : 'var(--text2)', 
                    borderRadius: 'var(--radius)', 
                    cursor: 'pointer', 
                    fontSize: '13px', 
                    fontFamily: 'var(--font-display)', 
                    whiteSpace: 'nowrap', 
                    transition: 'all .2s' 
                  }}
                >
                  Load template
                </button>
              </div>

              <div id="notes-tabs" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
                {Object.keys(noteData).length === 0 ? (
                  <span style={{ fontSize: '12px', color: 'var(--text3)' }}>No notes yet — create your first one above.</span>
                ) : (
                  Object.keys(noteData).map(k => (
                    <div
                      key={k}
                      onClick={() => openNote(k)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        border: '1px solid',
                        transition: 'all .2s',
                        background: activeNote === k ? 'var(--teal-bg2)' : 'var(--bg4)',
                        borderColor: activeNote === k ? 'var(--teal-d)' : 'var(--border2)',
                        color: activeNote === k ? 'var(--teal)' : 'var(--text2)',
                      }}
                    >
                      {k}
                    </div>
                  ))
                )}
              </div>

              <textarea 
                className="notes-editor" 
                id="notes-editor" 
                placeholder="Select or create a note above..."
                value={noteEditor}
                onChange={(e) => setNoteEditor(e.target.value)}
              ></textarea>
              
              <button className="notes-save-btn" onClick={() => saveNote(activeNote, noteEditor)}>Save note</button>
              {saveStatus && <span id="save-status" style={{ fontSize: '12px', color: 'var(--teal)', marginLeft: '12px' }}>{saveStatus}</span>}
            </div>
          </section>

          {/*  ══════════ RESOURCES ══════════  */}
          <section className="section fade-in" id="resources">
            <div className="section-eyebrow">Part 9</div>
            <div className="section-title">Where to learn (free)</div>
            <div className="section-sub">No paid courses needed. Official docs + one backup source per topic is enough.</div>

            <div className="two-col">
              <div className="card">
                <div className="card-title" style={{ color: 'var(--teal)' }}>Official docs (always first)</div>
                <ul>
                  <li><a href="https://nodejs.org/en/docs" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--teal)' }}>nodejs.org/en/docs</a> — Node.js</li>
                  <li><a href="https://expressjs.com/en/guide" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--teal)' }}>expressjs.com/en/guide</a> — Express</li>
                  <li><a href="https://www.postgresql.org/docs" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--teal)' }}>postgresql.org/docs</a> — Postgres</li>
                  <li><a href="https://jwt.io/introduction" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--teal)' }}>jwt.io/introduction</a> — JWT</li>
                  <li><a href="https://react.dev" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--teal)' }}>react.dev</a> — React (excellent)</li>
                  <li><a href="https://www.prisma.io/docs" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--teal)' }}>prisma.io/docs</a> — Prisma ORM</li>
                </ul>
              </div>
              <div className="card">
                <div className="card-title" style={{ color: 'var(--blue)' }}>Second explanation sources</div>
                <ul>
                  <li><a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)' }}>MDN Web Docs</a> — JS fundamentals</li>
                  <li><a href="https://javascript.info" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)' }}>javascript.info</a> — best free JS book</li>
                  <li><a href="https://roadmap.sh/backend" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)' }}>roadmap.sh/backend</a> — visual path</li>
                  <li><a href="https://theodinproject.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)' }}>theodinproject.com</a> — structured free</li>
                  <li><a href="https://devdocs.io" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--blue)' }}>devdocs.io</a> — all docs in one place</li>
                </ul>
              </div>
            </div>

            <div className="card card-amber">
              <div className="card-title" style={{ color: 'var(--amber)' }}>The correct order of using resources</div>
              <div className="highlight highlight-amber"><strong>1st: Try yourself (15 min)</strong> → <strong>2nd: Official docs</strong> → <strong>3rd: Ask AI conceptually</strong> → <strong>4th: MDN/javascript.info</strong> → <strong>5th: Stack Overflow (read, understand, don't copy)</strong><br /><br />YouTube is for motivation and high-level overviews only. Never for syntax or implementation. If you're watching and typing what they type — you are transcribing, not learning.</div>
            </div>
          </section>

          {/*  CLOSING  */}
          <div className="divider"></div>
          <div className="card card-teal" style={{ textAlign: 'center', padding: '32px' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: '800', color: 'var(--teal)', marginBottom: '12px' }}>One last thing</div>
            <p style={{ maxWidth: '560px', margin: '0 auto', fontSize: '15px', color: 'var(--text2)', lineHeight: '1.8' }}>At month 3 of this system, you will be able to build a full-stack app from scratch without help. That's not a small thing — most people who "know how to code" can't do that confidently. You are not behind. You're at the exact starting point, and now you have a map. Two to three honest hours a day, the 3-block structure, the AI techniques, the Feynman checks. The rest is just time.</p>
            <div style={{ marginTop: '20px', fontFamily: 'var(--font-display)', fontSize: '14px', color: 'var(--text3)' }}>Start tonight · Week 1, Day 1 · Blank file · Expense calculator · No YouTube</div>
          </div>

        </div>{/*  /content  */}
      </main>

      <Chatbot />
    </>
  );
}
