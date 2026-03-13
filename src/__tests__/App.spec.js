import { describe, expect, it } from 'vitest'

import { formatPercent } from '../utils/format'

describe('format utils', () => {
  it('formats percent values', () => {
    expect(formatPercent(0.86, 0)).toBe('86%')
  })
})
