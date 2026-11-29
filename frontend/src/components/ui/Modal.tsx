import { ReactNode, useEffect } from 'react';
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
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && !bloqueado) onFechar();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onFechar, bloqueado]);

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !bloqueado) onFechar();
      }}
    >
      <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby={tituloId}>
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
    </div>
  );
}
