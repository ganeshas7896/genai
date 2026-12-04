const $ = selector => document.querySelector(selector);
const STORAGE_KEY = 'learningHubContent';
const PROJECTS_KEY = 'learningHubProjects';
const PROGRESS_KEY = 'learningHubProgress';
let mode = 'login';
let currentTopic = 0;
let topics = JSON.parse(JSON.stringify(TOPICS));
let projects = [];
let progress = {};
const builtInTopicCount = TOPICS.length;

function iconSvg(isDark) {
  return isDark
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"></path></svg>';
}

function theme(value) {
  const isDark = value === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  localStorage.setItem('t', isDark ? 'dark' : 'light');
  document.querySelectorAll('.theme-toggle').forEach(button => {
    button.innerHTML = iconSvg(isDark);
    button.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    button.title = isDark ? 'Switch to light theme' : 'Switch to dark theme';
  });
}

function toggleTheme() {
  theme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
}

theme(localStorage.getItem('t') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#tt').onclick = toggleTheme;
$('#tt0').onclick = toggleTheme;

async function api(action, body) {
  const response = await fetch('auth.php?action=' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {})
  });
  return response.json();
}

function setMode(value) {
  mode = value;
  const login = mode === 'login';
  $('#atitle').textContent = login ? 'Log in' : 'Create account';
  $('#go').textContent = login ? 'Log in' : 'Sign up';
  $('#sw').textContent = login ? 'No account?' : 'Already registered?';
  $('#swb').textContent = login ? 'Create one' : 'Log in';
  $('#msg').textContent = '';
}

$('#swb').onclick = () => setMode(mode === 'login' ? 'register' : 'login');

function check(username, password) {
  if (!/^[a-z0-9_]*[A-Z][a-z0-9_]*$/.test(username) || username.length < 3) {
    return 'Username needs exactly one uppercase letter, the rest lowercase (min 3 characters).';
  }
  if (password.length < 6) return 'Password must be at least 6 characters.';
  return '';
}

$('#go').onclick = async () => {
  const username = $('#u').value.trim();
  const password = $('#p').value;
  const error = check(username, password);
  if (error) {
    $('#msg').textContent = error;
    return;
  }
  try {
    const result = await api(mode, { username, password });
    result.ok ? show(result.user) : $('#msg').textContent = result.msg;
  } catch (error) {
    $('#msg').textContent = 'Could not connect. Please try again.';
  }
};

['#u', '#p'].forEach(selector => $(selector).addEventListener('keydown', event => {
  if (event.key === 'Enter') $('#go').click();
}));

$('#out').onclick = async () => {
  try {
    await api('logout');
  } finally {
    $('#app').classList.add('hidden');
    $('#auth').classList.remove('hidden');
    $('#p').value = '';
  }
};

$('#menu').onclick = () => $('#nav').classList.toggle('open');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function loadSavedContent() {
  try {
    const savedTopics = localStorage.getItem(STORAGE_KEY);
    const savedProjects = localStorage.getItem(PROJECTS_KEY);
    const savedProgress = localStorage.getItem(PROGRESS_KEY);
    if (savedTopics) {
      const parsed = JSON.parse(savedTopics);
      if (Array.isArray(parsed)) {
        topics = TOPICS.map((topic, index) => parsed[index] || topic)
          .concat(parsed.slice(builtInTopicCount));
      }
    }
    if (savedProjects) {
      const parsed = JSON.parse(savedProjects);
      if (Array.isArray(parsed)) projects = parsed;
    }
    if (savedProgress) {
      const parsed = JSON.parse(savedProgress);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) progress = parsed;
    }
  } catch (error) {
    console.error('Unable to load saved learning content.', error);
    showNotice('Saved content could not be loaded. Your built-in topics are still available.', true);
  }
}

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    showNotice('Saved on this device.');
  } catch (error) {
    console.error('Unable to save learning content.', error);
    showNotice('Could not save your changes. Check available browser storage and try again.', true);
  }
}

function showNotice(message, isError) {
  const notice = $('#notice');
  if (!notice) return;
  notice.textContent = message;
  notice.classList.toggle('error', Boolean(isError));
  notice.classList.add('visible');
  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(() => notice.classList.remove('visible'), 2600);
}

function show(user) {
  loadSavedContent();
  $('#auth').classList.add('hidden');
  $('#app').classList.remove('hidden');
  $('#who').textContent = 'Hi, ' + user;
  openDashboard();
}

function renderNav() {
  $('#nav').innerHTML = `<label class="nav-search"><span>Search lessons</span>
      <input id="learning-search" type="search" placeholder="Search topics or lessons…" autocomplete="off">
    </label><button class="topic-button${currentTopic === -2 ? ' on' : ''}" data-home>
      <span class="topic-icon">⌂</span><span>My learning</span>
    </button>` + topics.map((topic, index) =>
    `<button class="topic-button${index === currentTopic ? ' on' : ''}" data-i="${index}">
      <span class="topic-icon">${escapeHtml(topic.icon)}</span><span>${escapeHtml(topic.title)}</span>
    </button>`
  ).join('') + `<button class="topic-button add-topic-link" data-add-topic>
      <span class="topic-icon">＋</span><span>Add topic</span>
    </button><button class="topic-button practice-link${currentTopic === -1 ? ' on' : ''}" data-practice>
      <span class="topic-icon">🧪</span><span>Practice &amp; Projects</span>
    </button>`;
  $('#nav').onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    $('#nav').classList.remove('open');
    if (button.hasAttribute('data-home')) {
      openDashboard();
    } else if (button.hasAttribute('data-practice')) {
      currentTopic = -1;
      renderNav();
      openPractice();
    } else if (button.hasAttribute('data-add-topic')) {
      topicForm();
    } else {
      openTopic(Number(button.dataset.i));
    }
  };
  $('#learning-search').addEventListener('input', event => renderSearchResults(event.target.value));
}

function lessonKey(topicIndex, sectionIndex) {
  return `${topicIndex}:${sectionIndex}`;
}

function countProgress() {
  let total = 0;
  let completed = 0;
  topics.forEach((topic, topicIndex) => {
    (topic.subs || []).forEach((section, sectionIndex) => {
      total += 1;
      if (progress[lessonKey(topicIndex, sectionIndex)]) completed += 1;
    });
  });
  return { total, completed, percent: total ? Math.round(completed / total * 100) : 0 };
}

function openDashboard() {
  currentTopic = -2;
  renderNav();
  const overall = countProgress();
  const firstIncomplete = topics.findIndex((topic, topicIndex) =>
    (topic.subs || []).some((section, sectionIndex) => !progress[lessonKey(topicIndex, sectionIndex)])
  );
  const continueIndex = firstIncomplete >= 0 ? firstIncomplete : 0;
  $('#main').innerHTML = `<div class="page-heading dashboard-heading"><div>
      <p class="eyebrow">YOUR LEARNING SPACE</p><h1>Welcome back 👋</h1>
      <p class="lead">Pick up where you left off and keep building your AI skills.</p>
    </div><button class="btn" data-continue>Continue learning →</button></div>
    <section class="progress-overview" aria-label="Overall learning progress">
      <div class="progress-ring" style="--progress:${overall.percent}%"><div><strong>${overall.percent}%</strong><span>complete</span></div></div>
      <div class="progress-copy"><h2>Your progress</h2><p>${overall.completed} of ${overall.total} lessons completed</p>
        <div class="progress-track"><span style="width:${overall.percent}%"></span></div></div>
      <div class="progress-stat"><strong>${topics.length}</strong><span>topics to explore</span></div>
    </section>
    <div class="section-heading"><div><p class="eyebrow">YOUR COURSES</p><h2>Learning topics</h2></div>
      <span class="save-hint">Progress saves on this device</span></div>
    <div class="dashboard-grid">${topics.map((topic, topicIndex) => {
      const sections = topic.subs || [];
      const done = sections.filter((section, sectionIndex) => progress[lessonKey(topicIndex, sectionIndex)]).length;
      const percent = sections.length ? Math.round(done / sections.length * 100) : 0;
      return `<button class="course-card" data-dash-topic="${topicIndex}">
        <span class="course-icon">${escapeHtml(topic.icon)}</span><span class="course-name">${escapeHtml(topic.title)}</span>
        <span class="course-description">${escapeHtml(topic.intro)}</span>
        <span class="course-progress"><span class="progress-track"><span style="width:${percent}%"></span></span>
          <span>${done}/${sections.length} lessons</span></span>
      </button>`;
    }).join('')}</div>`;
  $('#main').onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-continue')) openTopic(continueIndex);
    else if (button.hasAttribute('data-dash-topic')) openTopic(Number(button.dataset.dashTopic));
  };
}

function renderSearchResults(query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    if (currentTopic === -2) openDashboard();
    else if (currentTopic === -1) openPractice();
    else openTopic(currentTopic);
    return;
  }
  const results = [];
  topics.forEach((topic, topicIndex) => {
    if (`${topic.title} ${topic.intro}`.toLowerCase().includes(normalized)) {
      results.push({ topicIndex, sectionIndex: -1, title: topic.title, detail: topic.intro, icon: topic.icon });
    }
    (topic.subs || []).forEach((section, sectionIndex) => {
      if (`${section.name} ${section.text} ${section.lang || ''} ${section.code || ''}`.toLowerCase().includes(normalized)) {
        results.push({ topicIndex, sectionIndex, title: section.name, detail: topic.title, icon: topic.icon });
      }
    });
  });
  $('#main').innerHTML = `<p class="eyebrow">SEARCH RESULTS</p><h1>Matches for “${escapeHtml(query.trim())}”</h1>
    <p class="lead">${results.length} ${results.length === 1 ? 'result' : 'results'} found.</p>
    ${results.length ? `<div class="search-results">${results.map((result, index) =>
      `<button class="search-result" data-result="${index}"><span class="course-icon">${escapeHtml(result.icon)}</span>
        <span><strong>${escapeHtml(result.title)}</strong><small>${escapeHtml(result.detail)}</small></span><span aria-hidden="true">→</span>
      </button>`
    ).join('')}</div>` : '<div class="empty-state"><span>⌕</span><h2>No matches yet</h2><p>Try a topic name, lesson title, or another keyword.</p></div>'}`;
  $('#main').onclick = event => {
    const button = event.target.closest('[data-result]');
    if (!button) return;
    const result = results[Number(button.dataset.result)];
    openTopic(result.topicIndex);
    if (result.sectionIndex >= 0) {
      const lesson = document.querySelectorAll('.lesson-card')[result.sectionIndex];
      if (lesson) {
        lesson.open = true;
        lesson.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };
}

function openTopic(index) {
  if (index < 0 || index >= topics.length) {
    showNotice('There is no next topic yet.');
    return;
  }
  currentTopic = index;
  renderNav();
  const topic = topics[index];
  $('#main').innerHTML = `<div class="page-heading">
      <div><p class="eyebrow">LEARNING PATH</p><h1>${escapeHtml(topic.icon)} ${escapeHtml(topic.title)}</h1>
      <p class="lead">${escapeHtml(topic.intro)}</p></div>
      <div class="heading-actions"><button class="btn ghost" data-add-topic>＋ Add topic</button>
      <button class="btn ghost" data-edit-topic>Edit topic</button>
      <button class="btn" data-add-content>＋ Add content</button></div>
    </div>
    <div class="lesson-list">${(topic.subs || []).map((section, sectionIndex) =>
      `<details class="lesson-card"${sectionIndex === 0 ? ' open' : ''}>
        <summary><span>${escapeHtml(section.name)}</span><span class="summary-arrow">⌄</span></summary>
        <div class="lesson-body"><p>${escapeHtml(section.text)}</p>
        <div class="cbar"><span>Practice code (${escapeHtml(section.lang || 'Python')})</span>
          <div class="inline-actions"><button class="btn tiny ghost" data-edit-content="${sectionIndex}">Edit</button>
          <button class="btn tiny ghost" data-copy="${sectionIndex}">Copy</button>
          <button class="btn tiny ${progress[lessonKey(index, sectionIndex)] ? 'completed-button' : 'ghost'}" data-toggle-complete="${sectionIndex}">
            ${progress[lessonKey(index, sectionIndex)] ? '✓ Completed' : 'Mark complete'}
          </button></div></div>
        <pre><code>${escapeHtml(section.code || '')}</code></pre></div>
      </details>`
    ).join('')}</div>
    <div class="pn"><button class="btn ghost" data-previous ${index === 0 ? 'disabled' : ''}>← Previous</button>
      <button class="btn" data-next>Next topic →</button></div>`;
  $('#main').onclick = handleTopicAction;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleTopicAction(event) {
  const target = event.target.closest('button');
  if (!target) return;
  if (target.hasAttribute('data-next')) {
    if (currentTopic + 1 >= topics.length) showNotice('You are on the last topic. There is no next topic yet.');
    else openTopic(currentTopic + 1);
  } else if (target.hasAttribute('data-previous')) {
    if (currentTopic > 0) openTopic(currentTopic - 1);
  } else if (target.hasAttribute('data-edit-topic')) {
    topicForm(currentTopic);
  } else if (target.hasAttribute('data-add-topic')) {
    topicForm();
  } else if (target.hasAttribute('data-add-content')) {
    contentForm(currentTopic);
  } else if (target.hasAttribute('data-edit-content')) {
    contentForm(currentTopic, Number(target.dataset.editContent));
  } else if (target.hasAttribute('data-copy')) {
    const code = topics[currentTopic].subs[Number(target.dataset.copy)].code || '';
    navigator.clipboard.writeText(code).then(() => showNotice('Code copied.'))
      .catch(() => showNotice('Clipboard access is unavailable in this browser.', true));
  } else if (target.hasAttribute('data-toggle-complete')) {
    const key = lessonKey(currentTopic, Number(target.dataset.toggleComplete));
    if (progress[key]) delete progress[key];
    else progress[key] = true;
    persist(PROGRESS_KEY, progress);
    openTopic(currentTopic);
  }
}

function topicForm(index) {
  const editing = index !== undefined;
  const topic = editing ? topics[index] : { title: '', icon: '📘', intro: '', subs: [] };
  $('#main').innerHTML = `<h1>${editing ? 'Edit topic' : 'Add a topic'}</h1><form id="topic-form" class="editor-form">
    <label>Topic title<input name="title" maxlength="100" required value="${escapeHtml(topic.title)}"></label>
    <label>Icon or emoji<input name="icon" maxlength="8" value="${escapeHtml(topic.icon)}"></label>
    <label>Introduction<textarea name="intro" rows="3" maxlength="500">${escapeHtml(topic.intro)}</textarea></label>
    <div class="form-actions"><button type="button" class="btn ghost" data-cancel>Cancel</button><button class="btn">Save topic</button></div>
  </form>`;
  $('#topic-form').onsubmit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const updated = { ...topic, title: data.get('title').trim(), icon: data.get('icon').trim() || '📘', intro: data.get('intro').trim() };
    if (editing) topics[index] = updated;
    else {
      topics.push(updated);
      index = topics.length - 1;
    }
    persist(STORAGE_KEY, topics);
    openTopic(index);
  };
  $('#main').querySelector('[data-cancel]').onclick = () => {
    if (editing) openTopic(index);
    else if (currentTopic === -1) openPractice();
    else if (currentTopic === -2) openDashboard();
    else openTopic(currentTopic);
  };
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function contentForm(topicIndex, sectionIndex) {
  const editing = sectionIndex !== undefined;
  const section = editing ? topics[topicIndex].subs[sectionIndex] : { name: '', text: '', lang: 'Python', code: '' };
  $('#main').innerHTML = `<h1>${editing ? 'Edit content' : 'Add content'}</h1>
    <form id="content-form" class="editor-form">
      <label>Content title<input name="name" maxlength="120" required value="${escapeHtml(section.name)}"></label>
      <label>Description<textarea name="text" rows="3" maxlength="1200">${escapeHtml(section.text)}</textarea></label>
      <label>Practice language<input name="lang" maxlength="40" value="${escapeHtml(section.lang || 'Python')}"></label>
      <label>Practice content / code<textarea name="code" rows="12" class="code-input">${escapeHtml(section.code || '')}</textarea></label>
      <div class="form-actions"><button type="button" class="btn ghost" data-cancel>Cancel</button><button class="btn">${editing ? 'Save changes' : 'Add content'}</button></div>
    </form>`;
  $('#content-form').onsubmit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const updated = { name: data.get('name').trim(), text: data.get('text').trim(), lang: data.get('lang').trim(), code: data.get('code') };
    if (editing) topics[topicIndex].subs[sectionIndex] = updated;
    else topics[topicIndex].subs.push(updated);
    persist(STORAGE_KEY, topics);
    openTopic(topicIndex);
  };
  $('#main').querySelector('[data-cancel]').onclick = () => openTopic(topicIndex);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openPractice() {
  $('#main').innerHTML = `<div class="page-heading"><div><p class="eyebrow">BUILD BY DOING</p><h1>🧪 Practice &amp; Projects</h1>
    <p class="lead">Create a project, write your practice notes, and keep your progress saved on this device.</p></div>
    <button class="btn" data-add-project>＋ Add project</button></div>
    <section class="practice-notes"><label for="practice-notes">My practice notes</label>
      <textarea id="practice-notes" rows="5" placeholder="What are you learning or trying next?">${escapeHtml(localStorage.getItem('learningHubNotes') || '')}</textarea>
      <span class="save-hint">Notes save automatically on this device.</span></section>
    <div class="project-grid">${projects.map((project, index) => projectCard(project, index)).join('')}</div>`;
  const notes = $('#practice-notes');
  notes.addEventListener('input', () => {
    try {
      localStorage.setItem('learningHubNotes', notes.value);
    } catch (error) {
      console.error('Unable to save practice notes.', error);
      showNotice('Could not save practice notes. Check browser storage.', true);
    }
  });
  $('#main').onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-add-project')) projectForm();
    if (button.hasAttribute('data-edit-project')) projectForm(Number(button.dataset.editProject));
    if (button.hasAttribute('data-delete-project')) {
      projects.splice(Number(button.dataset.deleteProject), 1);
      persist(PROJECTS_KEY, projects);
      openPractice();
    }
  };
}

function projectCard(project, index) {
  return `<article class="project-card"><div class="project-card-top"><span class="project-mark">✦</span>
      <div class="inline-actions"><button class="btn tiny ghost" data-edit-project="${index}">Edit</button>
      <button class="btn tiny ghost" data-delete-project="${index}">Remove</button></div></div>
      <h2>${escapeHtml(project.title)}</h2><p>${escapeHtml(project.description)}</p>
      ${project.notes ? `<div class="project-notes"><strong>Practice notes</strong><p>${escapeHtml(project.notes)}</p></div>` : ''}
    </article>`;
}

function projectForm(index) {
  const editing = index !== undefined;
  const project = editing ? projects[index] : { title: '', description: '', notes: '' };
  $('#main').innerHTML = `<h1>${editing ? 'Edit project' : 'Add a practice project'}</h1>
    <form id="project-form" class="editor-form">
      <label>Project title<input name="title" maxlength="120" required value="${escapeHtml(project.title)}"></label>
      <label>Goal or project brief<textarea name="description" rows="3" maxlength="1200">${escapeHtml(project.description)}</textarea></label>
      <label>Practice notes<textarea name="notes" rows="6" maxlength="3000" placeholder="Add your solution notes, questions, or next steps">${escapeHtml(project.notes)}</textarea></label>
      <div class="form-actions"><button type="button" class="btn ghost" data-cancel>Cancel</button><button class="btn">${editing ? 'Save project' : 'Add project'}</button></div>
    </form>`;
  $('#project-form').onsubmit = event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const updated = { title: data.get('title').trim(), description: data.get('description').trim(), notes: data.get('notes').trim() };
    if (editing) projects[index] = updated;
    else projects.push(updated);
    persist(PROJECTS_KEY, projects);
    openPractice();
  };
  $('#main').querySelector('[data-cancel]').onclick = openPractice;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function start() {
  try {
    const result = await api('me');
    if (result.ok) show(result.user);
    else $('#auth').classList.remove('hidden');
  } catch (error) {
    $('#auth').classList.remove('hidden');
  }
}

start();
