export function watchForFormChanges(callback: () => void): MutationObserver {
  const observer = new MutationObserver((mutations) => {
    const hasRelevantChange = mutations.some(
      (m) =>
        m.type === 'childList' &&
        Array.from(m.addedNodes).some(
          (node) =>
            node instanceof HTMLElement &&
            (node.matches('input, select, textarea, form') ||
              node.querySelector('input, select, textarea, form')),
        ),
    );

    if (hasRelevantChange) {
      callback();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });

  return observer;
}
