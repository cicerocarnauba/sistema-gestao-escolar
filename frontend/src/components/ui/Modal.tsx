import { ReactNode, useLayoutEffect, useRef } from 'react';
import { MaterialIcon } from './MaterialIcon';

interface ModalProps {
  titulo: string;
  subtitulo?: ReactNode;
  tituloId?: string;
  /** Impede fechar (ESC, clique fora e botão) enquanto uma operação está em andamento. */
  bloqueado?: boolean;
  onFechar: () => void;
  children: ReactNode;
}

export function Modal({
  titulo,
  subtitulo,
  tituloId = 'modal-titulo',
  bloqueado = false,
  onFechar,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-modal-autofocus]')?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="modal-backdrop"
      aria-modal="true"
      aria-labelledby={tituloId}
      onCancel={(event) => {
        event.preventDefault();
        if (!bloqueado) onFechar();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !bloqueado) onFechar();
      }}
    >
      <div className="modal-dialog">
        <div className="modal-header">
          <div>
            <h2 id={tituloId}>{titulo}</h2>
            {subtitulo && <p>{subtitulo}</p>}
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onFechar}
            disabled={bloqueado}
            aria-label="Fechar"
          >
            <MaterialIcon name="close" className="modal-close-icon" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
