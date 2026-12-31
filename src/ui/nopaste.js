// Your code must be typed. Text from outside the game is refused in the code boxes, but moving your own text around is fine.
// shortcut: this stops easy copying only, somebody can still type over what is on another screen
const BOXES = '#code, #line, #nano, #fast, .typed', LONG = 80; // no keyboard types this many letters in one go
const flat = s => s.replace(/\r\n?/g, '\n').trim();
let own = '';

export const mayPaste = text => flat(text) !== '' && flat(text) === flat(own);
export const remember = text => { own = text || own; };

export function noPaste(root, refused) {
  const box = e => e.target.closest?.(BOXES), stop = e => { e.preventDefault(); refused(); };
  const chosen = () => { const f = document.activeElement; return typeof f?.selectionStart === 'number' && f.selectionStart !== f.selectionEnd ? f.value.slice(f.selectionStart, f.selectionEnd) : String(getSelection()); };
  for (const kind of ['copy', 'cut', 'dragstart']) root.addEventListener(kind, () => remember(chosen()), true);
  root.addEventListener('paste', e => { if (box(e) && !mayPaste(e.clipboardData?.getData('text/plain') ?? '')) stop(e); }, true);
  root.addEventListener('drop', e => { if (box(e) && !mayPaste(e.dataTransfer?.getData('text/plain') ?? '')) stop(e); }, true);
  root.addEventListener('beforeinput', e => { // phone keyboards have a clipboard of their own that sends no paste event
    if (box(e) && e.inputType.startsWith('insertText') && (e.data ?? '').length > LONG && !mayPaste(e.data)) stop(e);
  }, true);
}
