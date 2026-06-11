interface ServiceResultPanelProps {
  loading: boolean
  error: string | null
  result: unknown
  activeServiceLabel: string | null
}

export function ServiceResultPanel({
  loading,
  error,
  result,
  activeServiceLabel,
}: ServiceResultPanelProps) {
  return (
    <section className="result-panel" aria-live="polite">
      <header className="result-panel__header">
        <h2>Resultado</h2>
        {activeServiceLabel && (
          <span className="result-panel__badge">{activeServiceLabel}</span>
        )}
      </header>

      {loading && <p className="result-panel__status">Consultando servicio...</p>}

      {!loading && error && (
        <pre className="result-panel__error" role="alert">
          {error}
        </pre>
      )}

      {!loading && !error && result !== null && (
        <pre className="result-panel__json">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}

      {!loading && !error && result === null && (
        <p className="result-panel__placeholder">
          Seleccione un servicio para ver la respuesta de la API.
        </p>
      )}
    </section>
  )
}
