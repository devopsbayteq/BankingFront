import { API_BASE_URL } from '../config/apiServices'
import type {
  Account,
  ErrorResponse,
  Transaction,
  TransactionFilters,
  TransactionPagedResponse,
} from '../types/banking'

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: ErrorResponse,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function request<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`)

  if (!response.ok) {
    let body: ErrorResponse | undefined

    try {
      body = (await response.json()) as ErrorResponse
    } catch {
      body = undefined
    }

    throw new ApiError(
      body?.message ?? `Request failed with status ${response.status}`,
      response.status,
      body,
    )
  }

  return (await response.json()) as T
}

export function buildTransactionsQuery(filters: TransactionFilters = {}): string {
  const params = new URLSearchParams()

  if (filters.page !== undefined) params.set('page', String(filters.page))
  if (filters.pageSize !== undefined) params.set('pageSize', String(filters.pageSize))
  if (filters.from) params.set('from', filters.from)
  if (filters.toDate) params.set('toDate', filters.toDate)
  if (filters.type) params.set('type', filters.type)

  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function getAccount(accountId: string): Promise<Account> {
  return request<Account>(`/api/v1/accounts/${encodeURIComponent(accountId)}`)
}

export async function getTransactions(
  accountId: string,
  filters: TransactionFilters = {},
): Promise<TransactionPagedResponse> {
  const query = buildTransactionsQuery(filters)
  return request<TransactionPagedResponse>(
    `/api/v1/accounts/${encodeURIComponent(accountId)}/transactions${query}`,
  )
}

export async function getTransactionById(
  accountId: string,
  transactionId: string,
): Promise<Transaction> {
  return request<Transaction>(
    `/api/v1/accounts/${encodeURIComponent(accountId)}/transactions/${encodeURIComponent(transactionId)}`,
  )
}
