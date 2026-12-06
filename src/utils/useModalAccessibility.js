// Shared accessibility hook for modal dialogs:
// - Closes on Escape key
// - Locks background page scroll while open
// - Moves focus into the modal on open and restores focus when closed

import { useEffect, useRef } from 'react';

export function useModalAccessibility(isOpen, onClose, initialFocusRef = null) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the designated element or the dialog container on open
    const focusTimer = window.requestAnimationFrame(() => {
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
      } else if (containerRef.current) {
        containerRef.current.focus();
      }
    });

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, onClose, initialFocusRef]);

  return containerRef;
}
