import React, { useLayoutEffect, useRef } from 'react';

type ModalDialogProps = Omit<React.ComponentProps<'dialog'>, 'onClose' | 'onCancel' | 'ref'> & {
  onClose: () => void;
};

// Native modal: the browser moves focus in, keeps it inside, handles Escape and gives focus back.
// Render it only while open.
export const ModalDialog: React.FC<ModalDialogProps> = ({ onClose, className = '', ...props }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={`m-0 w-full h-full max-w-none max-h-none text-inherit backdrop:bg-transparent ${className}`}
      {...props}
    />
  );
};
