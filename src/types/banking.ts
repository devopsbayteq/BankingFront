export interface Account {
  accountId?: string | null
  holderName?: string | null
  accountType?: string | null
  balance: number
  currency?: string | null
}

export interface Transaction {
  transactionId?: string | null
  accountId?: string | null
  transactionDate: string
  description?: string | null
  amount: number
  runningBalance: number
  type?: string | null
  category?: string | null
  status?: string | null
  currency?: string | null
}

export interface TransactionPagedResponse {
  data?: Transaction[] | null
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface ErrorResponse {
  statusCode: number
  message?: string | null
  detail?: string | null
  timestamp: string
}

export interface TransactionFilters {
  page?: number
  pageSize?: number
  from?: string
  toDate?: string
  type?: string
}

export type HttpMethod = 'GET'

export interface ApiServiceDefinition {
  id: string
  operationId: string
  tag: string
  method: HttpMethod
  path: string
  summary: string
  description: string
}
