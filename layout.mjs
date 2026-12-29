// SPDX-License-Identifier: MIT
// Turns the content into pages. A lesson's four steps are all open here, so the page
// is whole without scripts or a runtime. src/steps.mjs then shows one at a time. The
// names step, data-step, lesson-code and lesson-run are the ones it looks for.
const esc = text => String(text).replace(/[&<>"]/g, char => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[char]));
// Text with `code` in it.
const rich = text => text.split('`').map((part, i) => i % 2 ? `<code>${esc(part)}</code>` : esc(part)).join('');
const plain = text => `<pre class="code-block" tabindex="0"><code>${esc(text)}</code></pre>`;
const bullets = lines => `<ul>\n${lines.map(line => `<li>${rich(line)}</li>`).join('\n')}\n</ul>`;
// With large letters on a phone a table may be too wide. Then it scrolls in its box.
const table = ({head, rows}) => `<div class="table-box"><table>
<thead><tr>${head.map(cell => `<th scope="col">${rich(cell)}</th>`).join('')}</tr></thead>
<tbody>
${rows.map(([first, ...rest]) => `<tr><th scope="row">${rich(first)}</th>${rest.map(cell => `<td>${rich(cell)}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table></div>`;
const blocks = items => items.map(item => typeof item === 'string' ? `<p>${rich(item)}</p>` : item.picture ? `<figure class="intro-picture">${item.picture.svg}\n<figcaption>${rich(item.picture.caption)}</figcaption></figure>` : item.head ? `<h3>${rich(item.head)}</h3>` : item.list ? bullets(item.list) : item.strong ? `<p><strong>${rich(item.strong)}</strong> ${rich(item.text)}</p>` : item.table ? table(item.table) : plain(item.code)).join('\n');
// Both warnings are in the shared introduction, which opens at a learner's first run. They also begin the
// Source and licences part of every page. Their words are fixed: runtime_pin.py looks for them.
const WARNINGS = '<p>Use trusted code only. Keep secrets out of the guest, the small computer that runs your programs here.</p>\n';
// It stands beside every program to mend or write, so nothing moves when a hint comes. Its place is kept until the header's script is there.
const LOOK_UP = '<p class="look-up" data-look-up>Need to look something up? <button type="button" class="lesson-quiet" data-open-manuals>Open Manuals</button></p>';
const SHELL = ['app-status.css', 'code-runner.css', 'manuals.css', 'runtime-recovery.css', 'course-parts.css', 'course-offline.css', 'calculator.css'];
const REPORT = 'https://github.com/snowch-labs/course-and-lab-shared/blob/main/docs/licence-compliance-and-remediation.md#report-a-concern';
const units = chapter => [...chapter.lessons, chapter.task].filter(Boolean);
const isTask = unit => unit.kind === 'task';
const name = unit => isTask(unit) ? `Chapter task: ${unit.title}` : unit.kind === 'lesson' ? `${unit.number} ${unit.title}` : `More practice: ${unit.title}`;

function page(course, {title, up, body, script, main}) {
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'">
<title>${esc(title)}</title>
<link rel="icon" href="${up}app/icon.svg" type="image/svg+xml">
${SHELL.map(file => `<link rel="stylesheet" href="${up}app/shell/${file}">`).join('\n')}
<link rel="stylesheet" href="${up}app/riscv.css">
<script src="${up}app/theme.js"></script>
<script type="module" src="${up}app/header.mjs"></script>
<script type="module" src="${up}app/${script}"></script>
<a class="skip" href="#main">Skip to the content</a>
<header class="site-header">
<a class="brand" href="${up || './'}"><span aria-hidden="true">${esc(course.mark)}</span> <span>${esc(course.name)}</span></a>
<div class="header-actions"></div>
</header>
<main id="main" tabindex="-1"${main ? ` class="${main}"` : ''}>
${body}
</main>
<footer>
<details class="source-details">
<summary><h2 id="source-title">Source and licences</h2></summary>
<section id="source-and-licences" tabindex="-1" aria-labelledby="source-title">
${course.block && WARNINGS + (typeof course.block === 'function' ? course.block(up) : course.block)}<p>You may use, change and share this course under the <a href="${up}LICENSE.txt">MIT licence</a>. The source of the course is in the <a href="${course.repository}">course repository</a>. The header and the code runner are from the <a href="https://github.com/snowch-labs/course-and-lab-shared">shared course project</a>, under the same licence. The header's icons are Material Symbols by Google, under the <a href="${up}app/shell/header-controls.LICENSE.txt">Apache License 2.0</a>.</p>
${course.block ? '' : `<p><a href="${REPORT}">Report a licence concern</a></p>
`}</section>
</details>
</footer>
</html>
`;
}

// The whole site while the course is offline. It is also the page for every lesson's address,
// so it names no file beside it.
export const offlinePage = course => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="robots" content="noindex">
<title>${esc(course.name)} is not available now</title>
<style>:root{color-scheme:light dark}body{max-width:34rem;margin:0 auto;padding:3rem 1.25rem;font:1.0625rem/1.6 system-ui,sans-serif}h1{line-height:1.25}a{display:inline-flex;min-height:44px;align-items:center}</style>
<main>
<h1>${esc(course.name)} is not available now</h1>
<p>The course is not online now. Nothing is wrong with your device.</p>
<p>If you did lessons here before, your work is still kept in this browser, unless you clear its data.</p>
<p><a href="${course.repository}">The course repository</a><br><a href="${REPORT}">Report a licence concern</a></p>
</main>
</html>
`;

const list = (chapter, base) => `<ol class="lessons">
${units(chapter).map(unit => `<li data-lesson="${unit.key}"><a href="${base}${unit.folder}/"><span class="tick" aria-hidden="true"></span><span class="n">${isTask(unit) ? 'Task' : unit.number}</span><span class="what"><span class="name">${esc(unit.title)}</span> <span class="objective">${rich(unit.objective)}</span></span><span class="state" data-state></span></a></li>`).join('\n')}
</ol>
<ul class="extras">
${[[chapter.practice, 'More practice: '], [chapter.second, 'More practice: '], [chapter.extra, '']].filter(([unit]) => unit).map(([unit, before]) => `<li><a href="${base}${unit.folder}/">${before}${esc(unit.title)}</a> <span class="objective">${rich(unit.objective)}</span></li>`).join('\n')}
</ul>`;

// The parts of the plan, with each chapter's number and, for a chapter that has pages, the chapter.
export function contents(plan, chapters) {
  let number = 0, optional = false;
  const seen = new Set(), parts = plan.map(part => {
    if (optional && !part.optional) throw Error(`The part ${part.title} is not optional, but a part before it is.`);
    optional = Boolean(part.optional);
    return {...part, optional, chapters: part.chapters.map(item => {
      const live = chapters.find(({folder}) => folder === item.folder);
      number++;
      if (seen.has(item.folder)) throw Error(`The plan has the chapter ${item.folder} twice.`);
      seen.add(item.folder);
      if (live && live.number !== number) throw Error(`${live.title} is Chapter ${live.number} in course.mjs and Chapter ${number} in plan.mjs.`);
      if (!live && !(item.title && item.summary)) throw Error(`The chapter ${item.folder} has no pages, so plan.mjs needs its title and summary.`);
      return {...item, number, live};
    })};
  });
  for (const {folder} of chapters) if (!seen.has(folder)) throw Error(`The chapter ${folder} is not in plan.mjs.`);
  const main = parts.filter(part => !part.optional).reduce((sum, part) => sum + part.chapters.length, 0);
  return {parts, main, total: number, open: parts.findIndex(part => part.chapters.some(({live}) => live))};
}
// One row for each chapter. Its lessons are on the chapter's page.
const liveChapter = ({number, folder, title}) => `<li><a href="${folder}/" data-chapter="${folder}"><span class="n"><span class="visually-hidden">Chapter </span>${number}</span> <span class="what">${esc(title)}</span> <span class="state" data-state></span></a></li>`;
// The project at the end of a part. It is optional, so it does not count in the course's progress.
const projectRow = ({key, title}) => `<li><a href="${key}/" data-project="${key}"><span class="n"></span> <span class="what">Project: ${esc(title)}</span> <span class="state" data-state>Optional</span></a></li>`;
const plannedChapter = ({number, title}) => `<li><span class="home-planned"><span class="n"><span class="visually-hidden">Chapter </span>${number}</span> <span class="what">${esc(title)}</span> <span class="state">Planned</span></span></li>`;
// Every part has the same form, whether its chapters are ready or not, so the page shows the whole course.
// The first part with a chapter to read is open. home.mjs opens the part where the learner is.
const partOf = ({title, summary, chapters, projects = []}, i, open) => `<details class="home-part"${open ? ' open' : ''}>
<summary><span><span class="home-label">Part ${i + 1}</span> <h3>${esc(title)}</h3></span></summary>
<p class="home-small">${rich(summary)}</p>
<ol class="home-rows">
${[...chapters.map(chapter => chapter.live ? liveChapter(chapter.live) : plannedChapter(chapter)), ...projects.map(projectRow)].join('\n')}
</ol>
</details>`;
// The parts come in two groups, each with a label: the main course, then the optional parts inside the kernel.
// The labels are not headings, so that each part's title stays the heading under Contents.
const groupOf = (parts, i) => i === 0 ? '<p class="home-group home-group-first">The main course</p>\n'
  : parts[i].optional && !parts[i - 1].optional ? `<p class="home-group">Optional: inside the kernel</p>\n<p class="home-small home-group-note">Parts ${i + 1} to ${parts.length} follow how the kernel works inside. They come after the main course.</p>\n` : '';
const partsOf = (parts, open) => parts.map((part, i) => groupOf(parts, i) + partOf(part, i, i === open)).join('\n');
// The lessons in course order, for the card and the counts in home.mjs.
const lessonData = chapters => JSON.stringify(chapters.map(chapter => ({folder: chapter.folder, number: chapter.number, title: chapter.title,
  lessons: units(chapter).map(unit => ({key: unit.key, folder: unit.folder, name: isTask(unit) ? `Task ${unit.title}` : `${unit.number} ${unit.title}`}))}))).replace(/</g, '\\u003c');

export function homePage(course) {
  const {parts, total, open} = contents(course.plan, course.chapters), ready = course.chapters.length;
  const next = ready < total ? ` data-planned="Chapter ${ready + 1}"` : '';
  const first = course.chapters[0], start = first.lessons[0];
  return page(course, {title: `${course.heading} · ${course.name}`, up: '', script: 'home.mjs', main: 'home-main', body: `<h1>${esc(course.heading)}</h1>
<p class="lead">${rich(course.lead)}</p>
<p class="how-link"><a href="${course.how.folder}/">${esc(course.how.question)}</a></p>
<ul class="home-facts">
${course.facts.map(fact => `<li>${esc(fact)}</li>`).join('\n')}
</ul>
<p class="notice no-runtime">This course is being built. You can read the lessons, but programs cannot run here yet.</p>
<section class="home-next" aria-labelledby="next-label" data-next${next}>
<div><p class="home-label" id="next-label" data-next-label>Start</p>
<p class="home-next-title" data-next-title>${esc(name(start))}</p>
<p class="home-small" data-next-progress>Your progress is kept in this browser.</p></div>
<a class="button primary" href="${first.folder}/${start.folder}/" aria-label="Start: ${esc(name(start))}" data-next-link>Start</a>
</section>
<h2>Contents</h2>
${partsOf(parts.map((part, i) => ({...part, projects: course.projects.filter(project => project.part === i)})), open)}
<script type="application/json" data-course>${lessonData(course.chapters)}</script>
${course.playground ? `<h2 id="playground">${esc(course.playground.title)}</h2>
<ul class="extras"><li><a href="${course.playground.folder}/">Open the playground</a> <span class="objective">${rich(course.playground.objective)}</span></li></ul>` : ''}
<p class="place"><a href="/">All courses</a></p>`});
}

// The page behind the question on the home page: how the course can run its programs here.
// One machine of the picture on the page that answers the first question.
const box = item => {
  if (Array.isArray(item)) return `<div class="how-row">${item.map(box).join('')}</div>`;
  if (item.yours) return `<div class="how-part is-yours">${esc(item.yours)}</div>`;
  return `<div class="how-part">${esc(item.name ?? item)}${(item.holds ?? []).map(box).join('')}</div>`;
};
const machine = (course, {name, chapter, boxes, between, text}) => `<div class="how-machine">
<p class="how-name"><strong>${esc(name)}</strong>${course.chapters.some(({folder}) => folder === chapter) ? '' : ' <span class="how-planned">Planned</span>'}</p>
${boxes.map(box).join('\n')}${between ? `\n<p class="how-link-between">${esc(between)}</p>` : ''}
<p class="how-text">${esc(text)}</p>
</div>`;
const machines = (course, {title, list}, start = '') => `<p class="how-pick">${esc(title)}</p>${start}
<div class="how-machines">
${list.map(item => machine(course, item)).join('\n')}
</div>`;
export function howPage(course) {
  const {question, answer, steps, machines: inside, desk, see, real, different, more, work} = course.how;
  const list = (title, rows) => `<section><h2>${title}</h2><ul>\n${rows.map(([name, text]) => `<li><strong>${esc(name)}</strong> ${esc(text)}</li>`).join('\n')}\n</ul></section>`;
  return page(course, {title: `${question} · ${course.name}`, up: '../', script: 'home.mjs', body: `<p class="place"><a href="../">Contents</a></p>
<h1>${esc(question)}</h1>
<p class="lead">${esc(answer)}</p>
<p class="notice no-runtime">Programs cannot run here yet. You can read the lessons.</p>
<figure class="how-map">
<p class="how-you">You press Run</p>
<div class="how-browser">
<p class="how-label">All of this happens in your browser</p>
<ol>
${steps.map(([name, text]) => `<li><strong>${esc(name)}</strong><span>${esc(text)}</span></li>`).join('\n')}
</ol>
${machines(course, inside)}
</div>
${desk ? `${machines(course, desk, '\n<div class="how-desk">\n<p class="how-label">Outside your browser</p>')}\n</div>\n` : ''}<p class="how-you">${esc(see)}</p>
</figure>
<div class="how-two">
${list('What is real', real)}
${list('What is different', different)}
</div>
${more.map(({title, text, link}) => `<h2>${esc(title)}</h2>\n<p>${esc(text)}</p>${link ? `\n<p class="how-link"><a href="${link.href}">${esc(link.name)}</a></p>` : ''}`).join('\n')}
<h2>Where your work is kept</h2>
<p>${esc(work)}</p>
<p><a class="button primary" href="../">Go to the lessons</a></p>`});
}

export const chapterPage = (course, chapter) => page(course, {title: `Chapter ${chapter.number}: ${chapter.title} · ${course.name}`, up: '../', script: 'home.mjs', body: `<p class="place"><a href="../">Contents</a></p>
<h1>Chapter ${chapter.number}: ${esc(chapter.title)}</h1>
<p class="lead">${rich(chapter.lead)}</p>
<p class="notice no-runtime">Programs cannot run here yet. You can read the lessons.</p>
${list(chapter, '')}`});

const toPlayground = up => `<p class="lesson-again" hidden><a class="to-playground" href="${up}playground/" data-to-playground>Open in playground</a> <span class="small">with the program as you have it now. The program on this page does not change.</span></p>`;
function editor(source) {
  const rows = source.replace(/\n$/, '').split('\n').length;
  return `<div class="editor"><div class="marks" aria-hidden="true"><div class="marker" data-marker hidden>\n</div></div><pre class="numbers" data-numbers aria-hidden="true">${Array.from({length: rows}, (_, i) => i + 1).join('\n')}</pre>
<textarea id="program" data-code wrap="off" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" rows="${rows}">
${esc(source)}</textarea></div>`;
}

function choice({value, label, output}) {
  const shown = output !== undefined ? `<code class="lesson-out">${esc(output)}</code>` : `<span>${rich(label ?? value)}</span>`;
  return `<label class="lesson-choice"><input type="radio" name="guess" value="${esc(value)}" autocomplete="off">${/^[A-Z]$/.test(value) ? `<span class="lesson-letter">${value}</span>` : ''}${shown}</label>`;
}

// The state of the machine that runs programs, above the steps: machine.mjs fills it in while the
// learner reads, so the first run does not start from nothing.
const MACHINE = '<div class="machine needs-runtime" data-machine><span class="machine-meter" data-machine-meter hidden><span></span></span><p class="machine-text" data-machine-text role="status"></p><span class="machine-part" data-machine-part aria-hidden="true" hidden></span></div>';

// The buttons, and what a run shows. `check` adds the place for what the check says.
const runCard = (unit, {order, sentence, check}) => `<section class="lesson-card lesson-run" aria-label="Run">
<p class="no-runtime">Programs cannot run here yet. The part that runs programs is still being made.${sentence}</p>
<div class="needs-runtime">
<div class="controls">${order}<button type="button" data-stop hidden>Stop</button><a class="source-link" href="#source-and-licences" data-source-link>Source and licences</a></div>
<p class="run-status" data-status role="status">Not run yet.</p>
${check ? '<div class="lesson-feedback" data-fix-feedback role="status" hidden></div>\n' : ''}<div class="lesson-problem" data-problem hidden></div>
<div data-output-box${unit.output ? '' : ' hidden'}><h3 id="output-title">Output</h3>
<pre class="output" data-output tabindex="0" aria-labelledby="output-title"></pre></div>
${unit.status ? '<p>Exit status: <strong data-exit-value>none yet</strong></p>\n' : ''}${unit.processes ? PROCESSES : ''}</div>
</section>`;
// A lesson with `processes`: the kernel's table of processes when the program first called getpid().
const PROCESSES = `<div data-snapshot-box hidden><h3 id="snapshot-title">Processes at <code>getpid()</code></h3>
<p>The kernel’s table of processes, at the moment when a process of the program first called <code>getpid()</code>.</p>
<div class="table-box"><table aria-labelledby="snapshot-title">
<thead><tr><th scope="col">PID</th><th scope="col">Name</th><th scope="col">State</th><th scope="col">Parent</th></tr></thead>
<tbody data-snapshot-rows></tbody>
</table></div></div>
`;

// A kernel lab: the learner changes files of xv6 itself, builds and boots that kernel, and the
// lab's commands run in it. `sources` maps each file of the lab to its text as the course has it.
function labPage(course, chapter, unit, sources) {
  const all = units(chapter), at = all.indexOf(unit), before = all[at - 1], following = course.chapters[course.chapters.indexOf(chapter) + 1];
  const next = following ? {href: `../../${following.folder}/`, text: `Next: Chapter ${following.number}: ${following.title}`} : {href: '../', text: `Back to Chapter ${chapter.number}`};
  const {lab, key} = unit, first = lab.files[0];
  for (const file of lab.files) if (sources[file] === undefined) throw Error(`${key}: the course has no ${file}`);
  // `start` takes some lines out of a file, for the learner to write. Each old text is there once.
  const given = Object.fromEntries(lab.files.map(file => [file, (lab.start?.[file] ?? []).reduce((text, [old, put]) => {
    if (text.split(old).length !== 2) throw Error(`${key}: ${file} does not have this text once: ${old}`);
    return text.replace(old, () => put);
  }, sources[file])]));
  // The runtime builds a file only when it differs from xv6's own, so a started file goes as it is.
  const original = Object.fromEntries(Object.keys(lab.start ?? {}).map(file => [file, sources[file]]));
  const data = {key, lab: {...lab, given, original}};
  const tabs = lab.files.map((file, i) => `<button type="button" role="tab" class="lab-tab" id="tab-${i}" data-file="${esc(file)}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}" aria-controls="lab-file">${esc(file)}<span class="visually-hidden" data-changed></span></button>`).join('');
  return page(course, {title: `${name(unit)} · ${course.name}`, up: '../../', script: 'lab.mjs', body: `<p class="place" id="place"><a href="../">Chapter ${chapter.number}: ${esc(chapter.title)}</a> <span>Chapter task</span></p>
<article data-lesson="${key}" data-lab data-parts="${all.map(part => part.key).join(' ')}">
<h1 aria-describedby="place">${esc(name(unit))}</h1>
<div class="intro">
${blocks(unit.intro)}
</div>
<div class="lesson-form">
<div class="lesson-card">
<div data-lab-goal>
${blocks(lab.goal)}
</div>
${LOOK_UP}
</div>
<section class="lesson-card lab-files" aria-label="Files of xv6">
<div class="lab-tabs" role="tablist" aria-label="Files">${tabs}</div>
<div id="lab-file" role="tabpanel" aria-labelledby="tab-0">
<div class="bar"><label for="program" data-file-name>${esc(first)}</label><span class="lab-file-buttons"><button type="button" class="lesson-quiet" data-diff aria-pressed="false">Show my changes</button><button type="button" class="reset-button" data-reset hidden>Reset this file</button></span></div>
${editor(given[first])}
<pre class="lab-diff" data-diff-view tabindex="0" hidden></pre>
</div>
<p class="edit-note" data-storage role="status"></p>
</section>
<section class="lesson-card lesson-run" aria-label="Build and check">
<p class="no-runtime">The kernel cannot be built here yet. The part that runs programs is still being made.</p>
<div class="needs-runtime">
<div class="controls"><button type="button" class="run-button primary" data-run>Build, boot and check</button><a class="source-link" href="#source-and-licences" data-source-link>Source and licences</a></div>
<p class="run-status" data-status role="status">Not built yet.</p>
<div class="lesson-feedback" data-fix-feedback role="status" hidden></div>
<div data-output-box><h3 id="output-title">Console</h3>
<pre class="output lab-console" data-output tabindex="0" aria-labelledby="output-title"></pre></div>
<form class="lab-terminal" data-terminal hidden><label for="lab-line">Type a command for xv6</label><span><input id="lab-line" data-line autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit">Send</button></span></form>
<section class="lab-inspect" data-inspect hidden aria-labelledby="inspect-title">
<h3 id="inspect-title">Look inside the kernel</h3>
<p>The kernel that you built is running. See its processes, as its table <code>proc[]</code> holds them, and the page table of each.</p>
<p><button type="button" data-processes>Show the processes</button></p>
<div class="table-box" data-process-box hidden><table>
<caption class="visually-hidden">The processes of the kernel</caption>
<thead><tr><th scope="col">PID</th><th scope="col">Name</th><th scope="col">State</th><th scope="col">Parent</th><th scope="col">Memory</th><th scope="col"><span class="visually-hidden">Page table</span></th></tr></thead>
<tbody data-process-rows></tbody>
</table></div>
<div data-page-box hidden>
<h4 data-page-title></h4>
<p>Each line is a virtual address that the page table maps, the physical address of that page, and what may be done there: <strong>R</strong> read, <strong>W</strong> write, <strong>X</strong> run code, and <strong>U</strong> also in user mode. Without U, the process cannot use a page: the trampoline and the trapframe at the top are the kernel’s, and the guard page below the stack has no U so that a stack that grows too far stops with a fault.</p>
<pre class="output lab-pages" data-page-list tabindex="0"></pre>
</div>
<p class="visually-hidden" data-inspect-status role="status"></p>
</section>
<p><button type="button" class="lesson-quiet" data-show-answer hidden>Show an answer</button></p>
<p class="visually-hidden" data-announce role="status"></p>
<div class="lab-answer" data-answer tabindex="-1" hidden>
<p>${rich(lab.solution.why)}</p>
${Object.entries(lab.solution.changes).map(([file, changes]) => `<h3>${esc(file)}</h3>\n${changes.map(([, to]) => plain(to.replace(/^\n+|\n+$/g, ''))).join('\n')}`).join('\n')}
</div>
</div>
</section>
<div class="lesson-done" data-done hidden><p><strong>Chapter task done.</strong></p><a class="button primary" href="${next.href}">${esc(next.text)}</a></div>
</div>
<script type="application/json" data-lesson-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</article>
<nav class="pager" aria-label="Lessons">${before ? `<a href="../${before.folder}/" rel="prev">Previous: ${esc(name(before))}</a>` : '<a href="../../">Contents</a>'}<a href="${next.href}">${esc(next.text)}</a></nav>`});
}

// What Run does in a kernel lesson: the kernel with the part in it, and the program it runs.
// A command in words: a line for the shell, a line that the power cuts short, a reboot, or a step of the
// host at the other end of the network card's wire.
const blockCount = n => n === 1 ? '1 block' : `${n} blocks`;
const commandWords = c => typeof c === 'string' ? `types <code>${esc(c)}</code> at its shell`
  : 'line' in c ? `types <code>${esc(c.line)}</code> and turns the power off once the kernel has written ${blockCount(c.writes)} to the disk`
  : 'reboot' in c ? `starts xv6 again on the same disk${c.reboot?.writes ? `, and turns the power off once that start has written ${blockCount(c.reboot.writes)}` : ''}`
  : `lets the host at the other end of the network card's wire send ${({ping: 'a ping', arp: 'an ARP request', udp: 'a UDP datagram', frame: 'a frame'})[Object.keys(c).find(k => k !== 'wait')] ?? 'a frame'}`;
const kernelRuns = ({file, commands = [], programs = [], ready}, button = 'Run') => `<div class="kernel-runs">
<p>${button} puts these lines into <code>${esc(file)}</code>${ready ? `, adds the lines that this chapter gives ready-made to it${(names => names.length ? ` and to ${names.slice(0, -1).join(', ')}${names.length > 1 ? ' and ' : ''}${names.at(-1)}` : '')(Object.keys(ready).filter(f => f !== file).map(f => `<code>${esc(f)}</code>`))}` : ''}, builds xv6 and starts it${!commands.length ? '' : commands.every(c => typeof c === 'string') ? `, and types ${commands.map(c => `<code>${esc(c)}</code>`).join(', then ')} at its shell` : `, and ${commands.map(commandWords).join(', then ')}`}.${programs.length === 1 ? ` That runs this program, <code>${esc(programs[0].name)}</code>:` : programs.length ? ' The programs:' : ''}</p>
${programs.map(p => (programs.length > 1 ? `<p><code>${esc(p.name)}</code>:</p>\n` : '') + plain(p.source.replace(/\n+$/, ''))).join('\n')}
</div>`;

export function lessonPage(course, chapter, unit, sources) {
  if (unit.lab) return labPage(course, chapter, unit, sources);
  const all = units(chapter), at = all.indexOf(unit), before = unit.kind === 'practice' ? unit === chapter.second ? chapter.practice : chapter.task : all[at - 1], after = isTask(unit) ? chapter.practice : unit.kind === 'practice' ? unit === chapter.practice ? chapter.second : undefined : all[at + 1];
  const {question, key} = unit, lesson = Boolean(question);
  const place = lesson ? `Lesson ${at + 1} of ${chapter.lessons.length}` : isTask(unit) ? 'Chapter task' : 'Optional';
  // A kernel lesson: its example and its program to fix stand in for lines of xv6's files. The page
  // gets each whole file, as the course has it, to put the part in.
  // A part may name `ready`: [old text, new text] pairs for xv6's files, as a lab's `start`, that
  // the page puts in before the part (Chapter 18's system calls). The part's own file is then the
  // changed one, and the other files go with every run.
  const part = (it, what) => {
    if (!it) return it;
    const files = {};
    for (const [file, pairs] of Object.entries(it.ready ?? {})) files[file] = pairs.reduce((text, [old, put]) => {
      if (text === undefined) throw Error(`${key}: the course has no ${file}`);
      if (text.split(old).length !== 2) throw Error(`${key}: the ${what}'s ready-made old text must be in ${file} once: ${JSON.stringify(old)}`);
      return text.replace(old, () => put);
    }, sources[file]);
    const original = files[it.file] ?? sources[it.file];
    if (original === undefined) throw Error(`${key}: the course has no ${it.file}`);
    if (original.split(it.from).length !== 2) throw Error(`${key}: the ${what}'s \`from\` must be in ${it.file} once`);
    const {ready, ...rest} = it;
    delete files[it.file];
    return {...rest, original, ...ready && {ready: files}};
  };
  const kernel = part(unit.kernel, 'example'), fix = unit.fix.lab ? {...unit.fix, lab: part(unit.fix.lab, 'fix')} : unit.fix;
  const file = kernel ? kernel.file : 'workbench.c', fixFile = fix.lab ? fix.lab.file : file;
  const data = {key, focus: unit.focus, fix, kernel, question: question && {line: question.line, until: question.until, none: question.none, choices: question.choices.map(({value, right, head, text}) => ({value, right, head, text}))}};
  // A practice page is the last one of its chapter.
  const following = course.chapters[course.chapters.indexOf(chapter) + 1];
  // From the task, the practice page is the next one. Who does not want it goes past it.
  const past = after?.kind === 'practice' && following ? `<a class="past" href="../../${following.folder}/">Or go on to Chapter ${following.number}</a>` : '';
  const next = after ? {href: `../${after.folder}/`, text: after.kind === 'practice' ? 'Next: more practice (optional)' : `Next: ${name(after)}`} : following ? {href: `../../${following.folder}/`, text: `Next: Chapter ${following.number}: ${following.title}`} : {href: '../', text: `Back to Chapter ${chapter.number}`};
  const step = (name, title, body) => `<li class="step" data-step="${name}">
<h2 class="step-title" id="step-${['read', 'run', 'why', 'fix'].indexOf(name) + 1}">${title}</h2>
<div class="step-body">
${body}
</div>
</li>`;
  const program = `<section class="${lesson ? 'lesson-card ' : ''}lesson-code" aria-label="Program">
<div class="bar"><label for="program"${kernel ? ` data-example="${esc(file)}" data-fix="${esc(fixFile)}"` : ''}>${esc(file)}</label><button type="button" class="reset-button" data-reset hidden>Reset</button></div>
${editor(lesson ? unit.program : fix.program)}
${unit.note ? `<p class="edit-note" data-note>${rich(unit.note)}</p>\n` : ''}<p class="edit-note" data-storage role="status"></p>
</section>${kernel ? '\n' + kernelRuns(kernel) : ''}`;
  const run = runCard(unit, {order: '<button type="button" class="run-button primary" data-run>Run</button>', sentence: lesson ? ' You can still read what this program does.' : '', check: !lesson});
  const done = `<div class="lesson-done" data-done hidden><p><strong>${lesson ? `Lesson ${unit.number} done.` : isTask(unit) ? 'Chapter task done.' : 'Done.'}</strong></p><a class="button primary" href="${next.href}">${esc(next.text)}</a>${past}</div>`;
  const form = lesson ? `<div class="lesson-form is-steps">
<ol class="steps">
${step('read', 'Read the program and guess', `${program}
<div class="lesson-predict">
<div id="question">${question.line ? `<p>Line ${question.line}:</p>
${plain(unit.program.split('\n')[question.line - 1].trim())}
` : ''}<p class="lesson-question">${rich(question.text)}</p></div>
<fieldset class="lesson-choices" data-choices aria-labelledby="question">
${question.choices.map(choice).join('\n')}
</fieldset>
</div>`)}
${step('run', 'Run the program', `${unit.run ? `<p class="needs-runtime">${rich(unit.run)}</p>\n` : ''}${run}`)}
${step('why', 'What happened', `<div class="lesson-feedback" data-guess-feedback><strong>${rich(question.none.head)}</strong> ${rich(question.none.text)}</div>
<div class="lesson-explain" data-explain>
${blocks(unit.why)}
<p class="takeaway"><strong>Remember:</strong> ${rich(unit.takeaway)}</p>
</div>
<details class="lesson-try needs-runtime" open>
<summary>Try a change (optional)</summary>
${blocks(unit.tries)}
</details>`)}
${step('fix', 'Fix a program and check it', `<section class="lesson-fix" data-fix-section aria-label="Fix a program">
<div data-fix-goal>
${blocks(fix.goal)}
</div>
${fix.lab ? kernelRuns(fix.lab, 'Run and check') + '\n' : ''}<p class="step-how needs-runtime">Change <code>${esc(fixFile)}</code> and then choose Run and check.</p>
${LOOK_UP}
<div data-fix-source>${plain(fix.program)}</div>
<div class="lesson-feedback" data-fix-feedback role="status" hidden></div>
</section>
${done}`)}
</ol>
<p class="visually-hidden" data-announce role="status"></p>
</div>` : `<div class="lesson-form">
<div class="lesson-card">
<div data-fix-goal>
${blocks(fix.goal)}
</div>
${LOOK_UP}
${program}
</div>
<div class="lesson-card">
${run}
</div>
${done}
</div>`;
  return page(course, {title: `${name(unit)} · ${course.name}`, up: '../../', script: 'lesson.mjs', body: `<p class="place" id="place"><a href="../">Chapter ${chapter.number}: ${esc(chapter.title)}</a> <span>${place}</span></p>
<article data-lesson="${key}"${isTask(unit) ? ` data-parts="${all.map(part => part.key).join(' ')}"` : ''}>
<h1 aria-describedby="place">${esc(name(unit))}</h1>
<div class="intro">
${blocks(unit.intro)}
</div>
${MACHINE}
${form}
${kernel ? '' : toPlayground('../../')}
<script type="application/json" data-lesson-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</article>
<nav class="pager" aria-label="Lessons">${before ? `<a href="../${before.folder}/" rel="prev">Previous: ${esc(name(before))}</a>` : '<a href="../../">Contents</a>'}<a href="${next.href}"${after ? ' rel="next"' : ''}>${esc(next.text)}</a>${past}</nav>`});
}

export const extraPage = (course, chapter, extra) => page(course, {title: `${extra.title} · ${course.name}`, up: '../../', script: 'download.mjs', body: `<p class="place"><a href="../">Chapter ${chapter.number}: ${esc(chapter.title)}</a> <span>Optional</span></p>
<h1>${esc(extra.title)}</h1>
${blocks(extra.intro)}
<h2>Get the program</h2>
<p>${rich(extra.download.text)} Save the file with the name below.</p>
${plain(extra.download.file)}
<pre class="code-block" tabindex="0" data-program data-from="${extra.download.from}" data-file="${esc(extra.download.file)}"><code>${esc(extra.download.program)}</code></pre>
<p><button type="button" data-download hidden>Download the file</button></p>
${toPlayground('../../')}
<p class="needs-runtime">${rich(extra.download.more)}</p>
${extra.parts.map(part => `${part.title ? `<h2>${esc(part.title)}</h2>\n` : ''}${blocks(part.text)}
${plain(part.code)}`).join('\n')}
<nav class="pager" aria-label="Lessons"><a href="../">Back to Chapter ${chapter.number}</a></nav>`});


// A project: one program in steps. Without scripts every step is open, with the program that the
// first step begins with. src/project.mjs moves the editor and Run into the step that the learner is at.
// A kernel project: the steps of a project, each a lab of its own, and one set of xv6's files that
// goes from step to step, with the tabs, the build and the console of a chapter task. Without
// scripts every step is open, with the files as the project gives them. src/kernel-project.mjs runs it.
function kernelProjectPage(course, project, sources) {
  const {key, steps, finished, lab} = project, up = '../../', first = lab.files[0];
  const after = course.plan.slice(0, project.part + 1).reduce((sum, part) => sum + part.chapters.length, 0) + 1, next = course.chapters.find(chapter => chapter.number === after);
  const onward = next ? {href: `${up}${next.folder}/`, text: `Go on to Chapter ${next.number}: ${next.title}`} : {href: up, text: 'Back to the contents'};
  // `lab.create` gives the text of a file that xv6 does not have, such as a program of the learner's.
  const created = lab.create ?? {};
  for (const file of Object.keys(created)) {
    if (!lab.files.includes(file)) throw Error(`${key}: create makes ${file}, which is not one of its files`);
    if (sources[file] !== undefined) throw Error(`${key}: create makes ${file}, which xv6 has already`);
  }
  sources = {...sources, ...created};
  for (const file of lab.files) if (sources[file] === undefined) throw Error(`${key}: the course has no ${file}`);
  // [old text, new text] pairs, each old text there once.
  const apply = (files, changes, what) => ({...files, ...Object.fromEntries(Object.entries(changes).map(([file, pairs]) => {
    if (!lab.files.includes(file)) throw Error(`${key}: ${what} changes ${file}, which is not one of its files`);
    return [file, pairs.reduce((text, [old, put]) => {
      if (text.split(old).length !== 2) throw Error(`${key}: ${what}: ${file} does not have this text once: ${old}`);
      return text.replace(old, () => put);
    }, files[file])];
  }))});
  const given = apply(Object.fromEntries(lab.files.map(file => [file, sources[file]])), lab.start ?? {}, 'start');
  // A file is sent to the runtime when it differs from its original, so a created file, whose
  // original is empty, is sent always.
  const original = Object.fromEntries([...Object.keys(lab.start ?? {}).map(file => [file, sources[file]]), ...Object.keys(created).map(file => [file, ''])]);
  // Each step's answer: the files as the answer of the step before left them, with its changes. Only
  // the files that differ from the given ones are in the page's data.
  let files = given;
  const answers = steps.map(step => { files = apply(files, step.answer, step.id); return Object.fromEntries(lab.files.filter(file => files[file] !== given[file]).map(file => [file, files[file]])); });
  const more = (summary, body) => `<details class="step-more"><summary>${summary}</summary>${body}</details>`;
  const step = ({title, goal, help, outline}, i) => `<li class="step">
<h2 class="step-title" id="step-${i + 1}"><button type="button" aria-expanded="true" aria-controls="project-step-${i + 1}"><span class="step-name">${rich(title)}</span> <span class="step-result"></span></button></h2>
<div class="step-body" id="project-step-${i + 1}">
<div class="project-text">
${blocks(goal)}
${help.map((text, n) => more(`Hint ${n + 1}`, `<p>${rich(text)}</p>`)).join('\n')}
${more('Show an outline', `<p>Each line is one thing to do. Write the C for it yourself.</p>${bullets(outline)}`)}
</div>
</div>
</li>`;
  // The answer of each step: the new text of each change, as a chapter task shows its answer.
  const answer = ({answer: changes, why}, i) => `<div class="lab-answer" data-answer="${i}" tabindex="-1" hidden>
<p>${rich(why)}</p>
${Object.entries(changes).map(([file, pairs]) => `<h3>${esc(file)}</h3>\n${pairs.map(([, to]) => plain(to.replace(/^\n+|\n+$/g, ''))).join('\n')}`).join('\n')}
</div>`;
  const tabs = lab.files.map((file, i) => `<button type="button" role="tab" class="lab-tab" id="tab-${i}" data-file="${esc(file)}" aria-selected="${i ? 'false' : 'true'}" tabindex="${i ? -1 : 0}" aria-controls="lab-file">${esc(file)}<span class="visually-hidden" data-changed></span></button>`).join('');
  const data = {key, files: lab.files, given, original, limit: lab.limit, steps: steps.map(({id, lab: check}, i) => ({id, ...check, answer: answers[i]}))};
  return page(course, {title: `Project: ${project.title} · ${course.name}`, up, script: 'kernel-project.mjs', body: `<p class="place" id="place"><a href="${up}">Contents</a> <span>Part ${project.part + 1}: ${esc(course.plan[project.part].title)}</span></p>
<article data-lesson="${key}" data-kernel-project>
<h1 aria-describedby="place">Project: ${esc(project.title)}</h1>
<div class="intro">
${blocks(project.intro)}
</div>
<h2>What your finished kernel can do</h2>
<div class="intro">
<p>${rich(finished.text)}</p>
${blocks([{table: finished.table}])}
</div>
${MACHINE}
<ol class="steps project-steps">
${steps.map(step).join('\n')}
</ol>
<div class="project-bench kernel-bench" data-project-bench>
${LOOK_UP}
<section class="lesson-card lab-files" aria-label="Files of xv6">
<div class="lab-tabs" role="tablist" aria-label="Files">${tabs}</div>
<div id="lab-file" role="tabpanel" aria-labelledby="tab-0">
<div class="bar"><label for="program" data-file-name>${esc(first)}</label><span class="lab-file-buttons"><button type="button" class="lesson-quiet" data-diff aria-pressed="false">Show my changes</button><button type="button" class="reset-button" data-reset hidden>Undo this step in this file</button></span></div>
${editor(given[first])}
<pre class="lab-diff" data-diff-view tabindex="0" hidden></pre>
</div>
<p class="edit-note" data-storage role="status"></p>
</section>
<section class="lesson-card lesson-run" aria-label="Build and check">
<p class="no-runtime">The kernel cannot be built here. You can still read the steps.</p>
<div class="needs-runtime">
<div class="controls"><button type="button" class="run-button primary" data-run>Build, boot and check</button><a class="source-link" href="#source-and-licences" data-source-link>Source and licences</a></div>
<p class="run-status" data-status role="status">Not built yet.</p>
<div class="lesson-feedback" data-fix-feedback role="status" hidden></div>
<div data-output-box><h3 id="output-title">Console</h3>
<pre class="output lab-console" data-output tabindex="0" aria-labelledby="output-title"></pre></div>
<p><button type="button" class="lesson-quiet" data-show-answer hidden>Show an answer</button></p>
${steps.map(answer).join('\n')}
<p class="project-next"><button type="button" class="button primary" data-next-step hidden>Go to step 2</button></p>
</div>
</section>
<div class="lesson-done" data-done hidden><p><strong>Project done.</strong></p><a class="button primary" href="${onward.href}">${esc(onward.text)}</a></div>
</div>
<script type="application/json" data-lesson-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</article>
<nav class="pager" aria-label="Lessons"><a href="${up}">Contents</a><a href="${onward.href}">${esc(onward.text)}</a></nav>`});
}

export function projectPage(course, project, sources = {}) {
  if (project.lab) return kernelProjectPage(course, project, sources);
  const {key, steps, finished} = project, [first] = steps, up = '../../';
  // The first chapter of the next part, by its number, if it is written.
  const after = course.plan.slice(0, project.part + 1).reduce((sum, part) => sum + part.chapters.length, 0) + 1, next = course.chapters.find(chapter => chapter.number === after);
  const more = (summary, body) => `<details class="step-more"><summary>${summary}</summary>${body}</details>`;
  const onward = next ? {href: `${up}${next.folder}/`, text: `Go on to Chapter ${next.number}: ${next.title}`} : {href: up, text: 'Back to the contents'};
  const step = ({title, fix, help, outline}, i) => `<li class="step">
<h2 class="step-title" id="step-${i + 1}"><button type="button" aria-expanded="true" aria-controls="project-step-${i + 1}"><span class="step-name">${rich(title)}</span> <span class="step-result"></span></button></h2>
<div class="step-body" id="project-step-${i + 1}">
<div class="project-text">
${blocks(fix.goal)}
${help.map((text, n) => more(`Hint ${n + 1}`, `<p>${rich(text)}</p>`)).join('\n')}
${more('Show an outline', `<p>Each line is one thing to do. Write the C for it yourself.</p>${bullets(outline)}`)}
</div>
</div>
</li>`;
  const run = runCard({output: true}, {order: '<button type="button" class="run-button primary" data-run>Run and check</button>', sentence: ' You can still read the steps.'});
  return page(course, {title: `Project: ${project.title} · ${course.name}`, up, script: 'project.mjs', body: `<p class="place" id="place"><a href="${up}">Contents</a> <span>Part ${project.part + 1}: ${esc(course.plan[project.part].title)}</span></p>
<article data-lesson="${key}">
<h1 aria-describedby="place">Project: ${esc(project.title)}</h1>
<div class="intro">
${blocks(project.intro)}
</div>
<h2>What your finished program can do</h2>
<div class="intro">
<p>${rich(finished.text)}</p>
${blocks([{table: finished.table}])}
</div>
${MACHINE}
<ol class="steps project-steps">
${steps.map(step).join('\n')}
</ol>
<div class="project-bench" data-project-bench>
<div>
${LOOK_UP}
<section class="lesson-code" aria-label="Program">
<div class="bar"><label for="program">workbench.c</label><button type="button" class="reset-button" data-reset hidden>Undo this step</button></div>
${editor(first.fix.program)}
<p class="edit-note" data-storage role="status"></p>
</section>
</div>
<div>
${run}
<div class="lesson-feedback" data-fix-feedback role="status" hidden></div>
<p class="project-next"><button type="button" class="button primary" data-next-step hidden>Go to step 2</button></p>
</div>
<div class="lesson-done" data-done hidden><p><strong>Project done.</strong></p><a class="button primary" href="${onward.href}">${esc(onward.text)}</a></div>
</div>
<script type="application/json" data-lesson-data>${JSON.stringify({key, steps: steps.map(({id, fix}) => ({id, fix}))}).replace(/</g, '\\u003c')}</script>
</article>
<nav class="pager" aria-label="Lessons"><a href="${up}">Contents</a><a href="${onward.href}">${esc(onward.text)}</a></nav>`});
}
