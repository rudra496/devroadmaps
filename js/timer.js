/* ========================================
   DevRoadmaps — Study Timer (Pomodoro)
   ======================================== */

const POMODORO_WORK = 25 * 60; // 25 minutes
const POMODORO_BREAK = 5 * 60; // 5 minutes

let timerInterval = null;
let timerSeconds = 0;
let timerRunning = false;
let timerRoadmap = '';
let timerMode = 'work'; // 'work' or 'break'

function getStudyTime() {
  const stored = readStoredJSON('devroadmaps-study-time', {});
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
  return Object.fromEntries(Object.entries(stored).filter(([, seconds]) => Number.isFinite(seconds) && seconds >= 0));
}

function addStudyTime(roadmap, seconds) {
  if (!isValidRoadmapSlug(roadmap) || !Number.isFinite(seconds) || seconds <= 0) return;
  const times = getStudyTime();
  times[roadmap] = (times[roadmap] || 0) + seconds;
  localStorage.setItem('devroadmaps-study-time', JSON.stringify(times));
  updateStudyTimeDisplay();
}

function getTotalStudyTime() {
  const times = getStudyTime();
  return Object.values(times).reduce((a, b) => a + b, 0);
}

function formatTime(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${s}s`;
}

function formatTimerDisplay(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function updateStudyTimeDisplay() {
  document.querySelectorAll('.total-study-time').forEach(el => {
    el.textContent = formatTime(getTotalStudyTime());
  });
}

function startTimer(roadmap) {
  if (timerRunning) return;
  timerRoadmap = roadmap;
  timerMode = 'work';
  timerSeconds = POMODORO_WORK;
  timerRunning = true;
  updateTimerUI();

  function tick() {
    timerSeconds--;
    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      timerRunning = false;
      if (timerMode === 'work') {
        addStudyTime(timerRoadmap, POMODORO_WORK);
        alert('Pomodoro complete! Take a 5-minute break.');
        timerMode = 'break';
        timerSeconds = POMODORO_BREAK;
        timerRunning = true;
        timerInterval = setInterval(tick, 1000);
      } else {
        timerMode = 'work';
        timerSeconds = POMODORO_WORK;
        alert('Break over! Ready for another session?');
        resetTimerUI();
      }
    }
    updateTimerUI();
  }

  timerInterval = setInterval(tick, 1000);
}

function stopTimer() {
  if (!timerRunning) return;
  // Save partial time if work mode
  if (timerMode === 'work') {
    const elapsed = POMODORO_WORK - timerSeconds;
    addStudyTime(timerRoadmap, elapsed);
  }
  clearInterval(timerInterval);
  timerRunning = false;
  resetTimerUI();
}

function updateTimerUI() {
  const display = document.getElementById('timerDisplay');
  const label = document.getElementById('timerLabel');
  if (!display) return;

  display.textContent = formatTimerDisplay(timerSeconds);
  if (label) label.textContent = timerMode === 'work' ? '🍅 Focus' : '☕ Break';
  display.style.color = timerMode === 'work' ? 'var(--accent)' : 'var(--green)';

  const btn = document.getElementById('timerToggle');
  if (btn) btn.textContent = timerRunning ? '⏸ Pause' : '▶ Start';
}

function resetTimerUI() {
  const display = document.getElementById('timerDisplay');
  if (display) display.textContent = formatTimerDisplay(POMODORO_WORK);
  const label = document.getElementById('timerLabel');
  if (label) label.textContent = '🍅 Focus';
  if (display) display.style.color = 'var(--accent)';
  const btn = document.getElementById('timerToggle');
  if (btn) btn.textContent = '▶ Start';
}

function toggleTimer(roadmap) {
  if (timerRunning) {
    stopTimer();
  } else {
    startTimer(roadmap);
  }
}

function initTimerWidget() {
  updateStudyTimeDisplay();
  resetTimerUI();
}

// Achievements check
async function checkAchievements() {
  const achievements = [];
  const studyTotal = getTotalStudyTime();

  // Study time achievements
  if (studyTotal >= 3600) achievements.push('study_hour');
  if (studyTotal >= 18000) achievements.push('study_5hours');
  if (studyTotal >= 36000) achievements.push('study_10hours');
  if (studyTotal >= 90000) achievements.push('study_25hours');

  // Check completed nodes across all roadmaps
  const ROADMAP_SLUGS = ['frontend','backend','fullstack','ml-ai','devops','mobile','cybersecurity','data-engineer','blockchain','game-dev','embedded-iot','product-manager','devsecops','qa-engineer','technical-writer','low-code-no-code','cloud-architect','platform-engineer','sre','ar-vr'];
  let totalCompleted = 0;
  let startedRoadmaps = 0;

  for (const slug of ROADMAP_SLUGS) {
    const stored = readStoredJSON(`progress-${slug}`, {});
    const progress = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
    const completed = Object.values(progress).filter(v => v).length;
    totalCompleted += completed;
    if (completed > 0) startedRoadmaps++;
  }

  if (totalCompleted >= 1) achievements.push('first_complete');
  if (totalCompleted >= 10) achievements.push('ten_nodes');
  if (totalCompleted >= 25) achievements.push('twenty_five_nodes');
  if (totalCompleted >= 50) achievements.push('fifty_nodes');
  if (totalCompleted >= 100) achievements.push('hundred_nodes');

  const bookmarks = typeof getBookmarks === 'function' ? getBookmarks() : [];
  if (bookmarks.length >= 10) achievements.push('bookmark_10');
  if (bookmarks.length >= 25) achievements.push('bookmark_25');
  if (startedRoadmaps >= 5) achievements.push('five_roadmaps');

  // Streak achievements
  const streakData = readStoredJSON('devroadmaps-streak', {});
  const streak = clampInt(streakData?.count, 0, 1000000);
  if (streak >= 3) achievements.push('streak_3');
  if (streak >= 7) achievements.push('streak_7');
  if (streak >= 30) achievements.push('streak_30');

  // Challenge achievements
  const challenges = readStoredJSON('devroadmaps-challenges', []);
  if (Array.isArray(challenges) && challenges.length >= 5) achievements.push('challenge_5');
  if (Array.isArray(challenges) && challenges.length >= 15) achievements.push('challenge_15');

  // Notes achievements
  const notes = readStoredJSON('devroadmaps-notes', {});
  let noteCount = 0;
  if (notes && typeof notes === 'object' && !Array.isArray(notes)) {
    Object.values(notes).forEach(arr => { if (Array.isArray(arr)) noteCount += arr.length; });
  }
  if (noteCount >= 5) achievements.push('note_5');
  if (noteCount >= 20) achievements.push('note_20');

  // Check if any roadmap is fully completed
  for (const slug of ROADMAP_SLUGS) {
    try {
      const resp = await fetch(`roadmaps/${slug}.json`);
      if (!resp.ok) continue;
      const data = await resp.json();
      const stored = readStoredJSON(`progress-${slug}`, {});
      const progress = stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
      const done = Object.values(progress).filter(v => v).length;
      if (done >= data.nodes.length && data.nodes.length > 0) {
        achievements.push('roadmap_complete');
        break;
      }
    } catch (e) {}
  }

  return achievements;
}

async function initAchievements() {
  const container = document.getElementById('achievementsGrid');
  if (!container) return;

  try {
    const resp = await fetch('achievements.json');
    const all = await resp.json();
    const unlocked = await checkAchievements();

    all.forEach(a => {
      const isUnlocked = unlocked.includes(a.id);
      const card = document.createElement('div');
      card.className = 'achievement-card' + (isUnlocked ? ' unlocked' : '');
      card.innerHTML = `
        <span class="achievement-icon">${isUnlocked ? escapeHTML(a.icon) : '🔒'}</span>
        <strong>${escapeHTML(a.title)}</strong>
        <small>${escapeHTML(a.description)}</small>
        ${isUnlocked ? '<span class="achievement-badge">✅ Unlocked</span>' : '<span class="achievement-badge locked">Locked</span>'}
      `;
      container.appendChild(card);
    });
  } catch (e) {}
}
