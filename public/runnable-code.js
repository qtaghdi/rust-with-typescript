import entries from './runnable-results.generated.js';

const results = new Map(entries);
const labels = {
  en: { show: 'View output', hide: 'Hide output', verified: 'Verified at build time', empty: '(No output)' },
  ko: { show: '실행 결과 보기', hide: '실행 결과 접기', verified: '빌드 시 검증한 결과', empty: '(출력 없음)' },
};

function setupOutputs() {
  const copy = labels[document.documentElement.lang.startsWith('ko') ? 'ko' : 'en'];
  for (const figure of document.querySelectorAll('figure.ec-runnable:not([data-output-attached])')) {
    const code = figure.querySelector('button[data-code]')?.getAttribute('data-code')
      ?.replace(/\u007f/g, '\n').replace(/\r\n/g, '\n').trimEnd();
    if (code === undefined || !results.has(code)) continue;
    figure.dataset.outputAttached = 'true';

    const details = document.createElement('details');
    details.className = 'ec-runnable-output';
    details.dataset.juliyaIgnore = '';
    const summary = document.createElement('summary');
    summary.className = 'ec-runnable-summary';
    const action = document.createElement('span');
    action.textContent = copy.show;
    const note = document.createElement('span');
    note.className = 'ec-runnable-note';
    note.textContent = copy.verified;
    summary.append(action, note);

    const pre = document.createElement('pre');
    pre.className = 'ec-runnable-output-pre';
    pre.textContent = results.get(code) || copy.empty;
    details.append(summary, pre);
    details.addEventListener('toggle', () => {
      action.textContent = details.open ? copy.hide : copy.show;
    });
    figure.insertAdjacentElement('afterend', details);
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupOutputs);
else setupOutputs();
document.addEventListener('astro:page-load', setupOutputs);
