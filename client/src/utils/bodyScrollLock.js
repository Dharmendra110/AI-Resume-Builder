let lockCount = 0;

let previousOverflow = "";

export function lockBodyScroll() {
  if (lockCount === 0) {
    previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
  }

  lockCount++;

  let released = false;

  return function release() {
    if (released) return;

    released = true;

    lockCount = Math.max(0, lockCount - 1);

    if (lockCount === 0) {
      document.body.style.overflow = previousOverflow;
    }
  };
}
