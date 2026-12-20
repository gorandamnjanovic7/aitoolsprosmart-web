import { useLayoutEffect } from 'react';

const ACTIVE_CLASS = 'v10-hidden-native-cursor';
const STYLE_ELEMENT_ID = 'v10-hidden-native-cursor-style';

const NATIVE_CURSOR_CSS = `
html.${ACTIVE_CLASS},
html.${ACTIVE_CLASS} body,
body.${ACTIVE_CLASS},
body.${ACTIVE_CLASS} img,
body.${ACTIVE_CLASS} video {
  cursor: auto !important;
}

html.${ACTIVE_CLASS} body a,
html.${ACTIVE_CLASS} body a *,
html.${ACTIVE_CLASS} body button,
html.${ACTIVE_CLASS} body button *,
html.${ACTIVE_CLASS} body [role="button"],
html.${ACTIVE_CLASS} body [role="button"] *,
html.${ACTIVE_CLASS} body [role="tab"],
html.${ACTIVE_CLASS} body [role="tab"] *,
html.${ACTIVE_CLASS} body summary,
html.${ACTIVE_CLASS} body summary *,
html.${ACTIVE_CLASS} body select,
html.${ACTIVE_CLASS} body label,
html.${ACTIVE_CLASS} body input[type="checkbox"],
html.${ACTIVE_CLASS} body input[type="radio"],
html.${ACTIVE_CLASS} body input[type="range"],
html.${ACTIVE_CLASS} body input[type="file"],
html.${ACTIVE_CLASS} body input[type="submit"],
html.${ACTIVE_CLASS} body input[type="button"],
html.${ACTIVE_CLASS} body .cursor-pointer,
html.${ACTIVE_CLASS} body .cursor-pointer * {
  cursor: pointer !important;
}

html.${ACTIVE_CLASS} body input:not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="color"]),
html.${ACTIVE_CLASS} body input[type="search"],
html.${ACTIVE_CLASS} body input[type="text"],
html.${ACTIVE_CLASS} body input[type="number"],
html.${ACTIVE_CLASS} body input[type="email"],
html.${ACTIVE_CLASS} body input[type="url"],
html.${ACTIVE_CLASS} body textarea,
html.${ACTIVE_CLASS} body [contenteditable="true"] {
  cursor: text !important;
}

html.${ACTIVE_CLASS} body button:disabled,
html.${ACTIVE_CLASS} body button:disabled *,
html.${ACTIVE_CLASS} body [aria-disabled="true"],
html.${ACTIVE_CLASS} body [aria-disabled="true"] *,
html.${ACTIVE_CLASS} body .cursor-not-allowed,
html.${ACTIVE_CLASS} body .cursor-not-allowed * {
  cursor: not-allowed !important;
}

html.${ACTIVE_CLASS} .v8-radar-cursor,
body.${ACTIVE_CLASS} .v8-radar-cursor {
  display: none !important;
  opacity: 0 !important;
  visibility: hidden !important;
}
`;

let activeMountCount = 0;

function enableHiddenNativeCursor() {
  if (typeof document === 'undefined') return;
  activeMountCount += 1;
  if (activeMountCount === 1) {
    document.documentElement.classList.add(ACTIVE_CLASS);
    document.body.classList.add(ACTIVE_CLASS);

    let styleEl = document.getElementById(STYLE_ELEMENT_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = STYLE_ELEMENT_ID;
      styleEl.textContent = NATIVE_CURSOR_CSS;
      document.head.appendChild(styleEl);
    }
  }
}

function disableHiddenNativeCursor() {
  if (typeof document === 'undefined') return;
  activeMountCount = Math.max(0, activeMountCount - 1);
  if (activeMountCount === 0) {
    document.documentElement.classList.remove(ACTIVE_CLASS);
    document.body.classList.remove(ACTIVE_CLASS);

    const styleEl = document.getElementById(STYLE_ELEMENT_ID);
    if (styleEl && styleEl.parentNode) {
      styleEl.parentNode.removeChild(styleEl);
    }
  }
}

export function useHiddenNativeCursor() {
  useLayoutEffect(() => {
    enableHiddenNativeCursor();
    return () => {
      disableHiddenNativeCursor();
    };
  }, []);
}

export default useHiddenNativeCursor;
