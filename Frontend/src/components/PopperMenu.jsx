import { useEffect, useRef, useState } from 'react';
import { usePopper } from 'react-popper';

/**
 * Interactive popover / dropdown built with react-popper (@popperjs/core).
 */
export default function PopperMenu({
  trigger,
  children,
  placement = 'bottom-end',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [referenceElement, setReferenceElement] = useState(null);
  const [popperElement, setPopperElement] = useState(null);
  const containerRef = useRef(null);

  const { styles, attributes } = usePopper(referenceElement, popperElement, {
    placement,
    modifiers: [
      { name: 'offset', options: { offset: [0, 8] } },
      { name: 'preventOverflow', options: { padding: 12 } },
    ],
  });

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <div ref={setReferenceElement} onClick={() => setOpen((prev) => !prev)}>
        {trigger({ open })}
      </div>
      {open && (
        <div
          ref={setPopperElement}
          style={styles.popper}
          {...attributes.popper}
          className={`z-50 rounded-xl border border-slate-200 bg-white shadow-xl ${className}`}
        >
          {typeof children === 'function' ? children({ close: () => setOpen(false) }) : children}
        </div>
      )}
    </div>
  );
}
