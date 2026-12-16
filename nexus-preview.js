// Small local replay of the repeated-line example in the Nexus AI demo.
window.renderNexusPreview = function (container) {
  const sample = ['// TODO: Retry on failure', '// TODO: Retry on failure', 'await sync();'];
  const cleaned = [...new Set(sample)];
  const pending = cleaned.filter(line => line.includes('TODO')).length;
  const steps = [
    { name: 'Input', note: 'The same TODO appears twice.', action: 'Clean up' },
    { name: 'Cleanup', note: 'One duplicate line removed.', action: 'Review' },
    { name: 'Review', note: 'Simulated code review', action: 'Replay' }
  ];

  container.classList.add('nx-preview');
  container.innerHTML = `
    <div class="nx-heading"><span class="pixel">Interactive sample</span><span class="nx-counter"></span></div>
    <div class="nx-steps" role="group" aria-label="Code review steps">
      ${steps.map(step => `<button type="button">${step.name}</button>`).join('')}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div class="nx-output"></div>
      <div class="nx-note"></div>
    </div>
    <button type="button" class="nx-next"></button>`;

  const buttons = container.querySelectorAll('.nx-steps button');
  const output = container.querySelector('.nx-output');
  const next = container.querySelector('.nx-next');
  function show(index) {
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', i === index));
    container.querySelector('.nx-counter').textContent = `${index+1} / ${steps.length}`;
    container.querySelector('.nx-note').textContent = steps[index].note;
    if (index === 2) {
      output.innerHTML = `<strong>${pending} open TODO</strong>
        <span>If sync fails, queue the change and retry it later.</span>`;
    } else {
      const lines = index === 0 ? sample : cleaned;
      output.replaceChildren(...lines.map((line,i) => {
        const code = document.createElement('code');
        code.dataset.line = i + 1;
        code.textContent = line;
        if (lines.indexOf(line) !== i) code.classList.add('nx-repeat');
        return code;
      }));
    }
    next.textContent = steps[index].action + (index === 2 ? ' ↺' : ' →');
    next.onclick = () => show((index+1) % steps.length);
  }
  buttons.forEach((button,i) => button.onclick = () => show(i));
  show(0);
};
