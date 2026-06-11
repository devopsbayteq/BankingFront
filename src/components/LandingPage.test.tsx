import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { LandingPage } from './LandingPage'
import * as bankingApi from '../services/bankingApi'

vi.mock('../services/bankingApi', () => ({
  ApiError: class ApiError extends Error {
    status: number

    constructor(message: string, status: number) {
      super(message)
      this.name = 'ApiError'
      this.status = status
    }
  },
  getAccount: vi.fn(),
  getTransactions: vi.fn(),
  getTransactionById: vi.fn(),
}))

describe('LandingPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renderiza los tres servicios del contrato OpenAPI', () => {
    render(<LandingPage />)

    expect(screen.getByText('Get account details')).toBeInTheDocument()
    expect(screen.getByText('List account transactions')).toBeInTheDocument()
    expect(screen.getByText('Get a single transaction')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /consumir servicio/i })).toHaveLength(3)
  })

  it('consume el servicio de cuenta y muestra el resultado', async () => {
    const user = userEvent.setup()
    const mockAccount = {
      accountId: 'ACC-001',
      holderName: 'Jane Doe',
      balance: 1500,
      currency: 'USD',
    }

    vi.mocked(bankingApi.getAccount).mockResolvedValue(mockAccount)

    render(<LandingPage />)

    await user.click(screen.getAllByRole('button', { name: /consumir servicio/i })[0])

    await waitFor(() => {
      expect(bankingApi.getAccount).toHaveBeenCalledWith('ACC-001')
      expect(screen.getByText(/"holderName": "Jane Doe"/)).toBeInTheDocument()
    })
  })

  it('valida que transactionId sea obligatorio para el tercer servicio', async () => {
    const user = userEvent.setup()

    render(<LandingPage />)

    await user.clear(screen.getByLabelText(/transacción/i))
    await user.click(screen.getAllByRole('button', { name: /consumir servicio/i })[2])

    expect(
      screen.getByText(/identificador de transacción es obligatorio/i),
    ).toBeInTheDocument()
    expect(bankingApi.getTransactionById).not.toHaveBeenCalled()
  })
})
