// Line numbers beside the code. A copy of the text with the same shape lies over the box, and only its numbers can be seen, so they stay right when a long line wraps.
const WHERE = /^(?:Line (\d+):|Type check, line (\d+):|\w+ on line (\d+)|On line (\d+):)/;
export const brokenLine = text => { const m = WHERE.exec(text?.trim() ?? ''); return m ? +m.slice(1).find(Boolean) : 0; };
let box, over, was = '', said, atError, bad = 0;
export function numberLines(now) { // `now` is the code box on the screen, if there is one. It runs every frame and does nothing when nothing changed
  if (now !== box) { over?.remove(); box = now; was = ''; said = null; bad = 0; if (box) { over = document.createElement('div'); over.className = 'lines'; over.ariaHidden = 'true'; over.append(document.createElement('div')); box.after(over); } }
  if (!box) return;
  const error = box.closest('.tool')?.querySelector('#result .bad pre') ?? null, { value } = box;
  if (error !== said) { said = error; atError = value; bad = brokenLine(error?.textContent); if (bad) was = ''; }
  const mark = value === atError ? bad : 0, shape = [box.offsetLeft, box.offsetTop, box.clientWidth, box.clientHeight, mark, value].join(); // the red mark goes away with the first change
  if (shape !== was) {
    was = shape; Object.assign(over.style, { left: box.offsetLeft + box.clientLeft + 'px', top: box.offsetTop + box.clientTop + 'px', width: box.clientWidth + 'px', height: box.clientHeight + 'px' });
    over.firstChild.replaceChildren(...value.split('\n').map((l, i) => { const d = document.createElement('div'); d.textContent = l || '\u200b'; d.dataset.n = i + 1; if (i + 1 === mark) d.className = 'broken'; return d; }));
  }
  const y = `translateY(${-box.scrollTop}px)`; if (over.firstChild.style.transform !== y) over.firstChild.style.transform = y;
}
