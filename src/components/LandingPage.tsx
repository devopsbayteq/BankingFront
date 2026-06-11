import { useState } from 'react'
import { API_BASE_URL, API_SERVICES } from '../config/apiServices'
import {
  ApiError,
  getAccount,
  getTransactionById,
  getTransactions,
} from '../services/bankingApi'
import type { ApiServiceDefinition } from '../types/banking'
import { ServiceResultPanel } from './ServiceResultPanel'

const DEFAULT_ACCOUNT_ID = 'ACC-001'

export function LandingPage() {
  const [accountId, setAccountId] = useState(DEFAULT_ACCOUNT_ID)
  const [transactionId, setTransactionId] = useState('')
  const [page, setPage] = useState('1')
  const [pageSize, setPageSize] = useState('10')
  const [transactionType, setTransactionType] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<unknown>(null)
  const [activeService, setActiveService] = useState<ApiServiceDefinition | null>(
    null,
  )

  async function handleServiceClick(service: ApiServiceDefinition) {
    const trimmedAccountId = accountId.trim()

    if (!trimmedAccountId) {
      setError('El identificador de cuenta es obligatorio.')
      setResult(null)
      setActiveService(service)
      return
    }

    if (service.id === 'get-transaction' && !transactionId.trim()) {
      setError('El identificador de transacción es obligatorio para este servicio.')
      setResult(null)
      setActiveService(service)
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)
    setActiveService(service)

    try {
      let data: unknown

      switch (service.id) {
        case 'get-account':
          data = await getAccount(trimmedAccountId)
          break
        case 'list-transactions':
          data = await getTransactions(trimmedAccountId, {
            page: Number(page) || 1,
            pageSize: Number(pageSize) || 10,
            type: transactionType || undefined,
          })
          break
        case 'get-transaction':
          data = await getTransactionById(trimmedAccountId, transactionId.trim())
          break
        default:
          throw new Error('Servicio no soportado.')
      }

      setResult(data)
    } catch (caughtError) {
      if (caughtError instanceof ApiError) {
        setError(
          `${caughtError.message} (HTTP ${caughtError.status})${
            caughtError.body?.detail ? `\n${caughtError.body.detail}` : ''
          }`,
        )
      } else if (caughtError instanceof Error) {
        setError(caughtError.message)
      } else {
        setError('Ocurrió un error inesperado al consumir el servicio.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="landing">
      <header className="landing__hero">
        <p className="landing__eyebrow">Banking Transactions API</p>
        <h1>Portal de servicios bancarios</h1>
        <p className="landing__subtitle">
          Accesos rápidos para consumir los endpoints expuestos en el contrato
          OpenAPI v1.
        </p>
        <p className="landing__api-url">
          Base URL: <code>{API_BASE_URL}</code>
        </p>
      </header>

      <section className="landing__form" aria-label="Parámetros de consulta">
        <div className="field">
          <label htmlFor="accountId">Cuenta (accountId)</label>
          <input
            id="accountId"
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
            placeholder="ACC-001"
          />
        </div>

        <div className="field">
          <label htmlFor="transactionId">Transacción (transactionId)</label>
          <input
            id="transactionId"
            value={transactionId}
            onChange={(event) => setTransactionId(event.target.value)}
            placeholder="TXN-0001"
          />
        </div>

        <div className="field-grid">
          <div className="field">
            <label htmlFor="page">Página</label>
            <input
              id="page"
              type="number"
              min="1"
              value={page}
              onChange={(event) => setPage(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="pageSize">Tamaño de página</label>
            <input
              id="pageSize"
              type="number"
              min="1"
              max="100"
              value={pageSize}
              onChange={(event) => setPageSize(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="transactionType">Tipo (DEBIT / CREDIT)</label>
            <input
              id="transactionType"
              value={transactionType}
              onChange={(event) => setTransactionType(event.target.value)}
              placeholder="Opcional"
            />
          </div>
        </div>
      </section>

      <section className="landing__services" aria-label="Servicios disponibles">
        {API_SERVICES.map((service) => (
          <article key={service.id} className="service-card">
            <div className="service-card__meta">
              <span className="service-card__tag">{service.tag}</span>
              <span className="service-card__method">{service.method}</span>
            </div>
            <h3>{service.summary}</h3>
            <p>{service.description}</p>
            <code className="service-card__path">{service.path}</code>
            <button
              type="button"
              className="service-card__button"
              onClick={() => handleServiceClick(service)}
              disabled={loading}
            >
              {loading && activeService?.id === service.id
                ? 'Consultando...'
                : 'Consumir servicio'}
            </button>
          </article>
        ))}
      </section>

      <ServiceResultPanel
        loading={loading}
        error={error}
        result={result}
        activeServiceLabel={activeService?.summary ?? null}
      />
    </div>
  )
}
