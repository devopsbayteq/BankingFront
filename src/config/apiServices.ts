import type { ApiServiceDefinition } from '../types/banking'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  'http://bbol-poc-ssd-ia-api-01.us-east-1.elasticbeanstalk.com'

export const API_SERVICES: ApiServiceDefinition[] = [
  {
    id: 'get-account',
    operationId: 'GetAccount',
    tag: 'Accounts',
    method: 'GET',
    path: '/api/v1/accounts/{accountId}',
    summary: 'Get account details',
    description: 'Returns summary information for the specified account.',
  },
  {
    id: 'list-transactions',
    operationId: 'GetTransactions',
    tag: 'Transactions',
    method: 'GET',
    path: '/api/v1/accounts/{accountId}/transactions',
    summary: 'List account transactions',
    description:
      'Returns a paginated, filterable list of movements for the specified account.',
  },
  {
    id: 'get-transaction',
    operationId: 'GetTransactionById',
    tag: 'Transactions',
    method: 'GET',
    path: '/api/v1/accounts/{accountId}/transactions/{transactionId}',
    summary: 'Get a single transaction',
    description:
      'Returns the full details of one transaction belonging to the specified account.',
  },
]
