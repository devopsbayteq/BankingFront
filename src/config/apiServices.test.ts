import { describe, expect, it } from 'vitest'
import { API_SERVICES } from './apiServices'

describe('API_SERVICES', () => {
  it('expone los tres endpoints definidos en el swagger', () => {
    expect(API_SERVICES).toHaveLength(3)
    expect(API_SERVICES.map((service) => service.operationId)).toEqual([
      'GetAccount',
      'GetTransactions',
      'GetTransactionById',
    ])
  })
})
