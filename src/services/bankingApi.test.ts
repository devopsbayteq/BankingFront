import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  ApiError,
  buildTransactionsQuery,
  getAccount,
  getTransactionById,
  getTransactions,
} from './bankingApi'

describe('bankingApi', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('construye query params para transacciones', () => {
    expect(
      buildTransactionsQuery({
        page: 2,
        pageSize: 25,
        type: 'CREDIT',
      }),
    ).toBe('?page=2&pageSize=25&type=CREDIT')
  })

  it('obtiene detalle de cuenta', async () => {
    const mockResponse = { accountId: 'ACC-001', balance: 100 }
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(getAccount('ACC-001')).resolves.toEqual(mockResponse)
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/accounts/ACC-001'),
    )
  })

  it('lista transacciones con filtros', async () => {
    const mockResponse = { data: [], page: 1, pageSize: 10, totalItems: 0 }
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(
      getTransactions('ACC-001', { page: 1, pageSize: 5, type: 'DEBIT' }),
    ).resolves.toEqual(mockResponse)

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/accounts/ACC-001/transactions?page=1&pageSize=5&type=DEBIT'),
    )
  })

  it('obtiene una transacción por id', async () => {
    const mockResponse = { transactionId: 'TXN-1', amount: 20 }
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockResponse,
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(getTransactionById('ACC-001', 'TXN-1')).resolves.toEqual(mockResponse)
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/accounts/ACC-001/transactions/TXN-1'),
    )
  })

  it('lanza ApiError cuando la API responde con error', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({
        statusCode: 404,
        message: 'Account not found.',
        timestamp: '2026-01-01T00:00:00Z',
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(getAccount('ACC-999')).rejects.toBeInstanceOf(ApiError)
    await expect(getAccount('ACC-999')).rejects.toMatchObject({
      message: 'Account not found.',
      status: 404,
    })
  })
})
