interface LoadingRowsProps {
  rotulo: string;
  linhas?: number;
}

export function LoadingRows({ rotulo, linhas = 3 }: LoadingRowsProps) {
  return (
    <div className="loading-rows" aria-busy="true" aria-label={rotulo}>
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="loading-row" />
      ))}
    </div>
  );
}
