/**
 * Read/write tier registration: the default profile exposes only the seven
 * read tools, `enableWriteTools: true` adds the seven unconditional write
 * tools, and `ci_run` additionally needs `ci.enabled`.
 * @module dsh-github/test/tool-tiers
 */
import { describe, expect, it } from 'vitest'
import type { PluginConfig } from '../src/index.ts'
import { READ_TOOL_NAMES, WRITE_TOOL_NAMES, toolTierOf } from '../src/tool-tiers.ts'
import { loadPlugin, makeServices } from './helpers.ts'

/** Resolve and apply the plugin with the given config; return the tool names. */
async function registered(config: Record<string, unknown> = {}): Promise<string[]> {
  const services = makeServices()
  await loadPlugin(services, { config: config as Partial<PluginConfig> })
  return [...services.tools.defs.keys()].sort()
}

const READS = [...READ_TOOL_NAMES].sort()
const WRITES_WITHOUT_CI = WRITE_TOOL_NAMES.filter(name => name !== 'ci_run').sort()

describe('tool tiers', () => {
  it('partitions the fifteen model-facing tools into seven reads and eight writes', () => {
    expect(READ_TOOL_NAMES).toHaveLength(7)
    expect(WRITE_TOOL_NAMES).toHaveLength(8)
    expect(new Set([...READ_TOOL_NAMES, ...WRITE_TOOL_NAMES]).size).toBe(15)
    for (const name of READ_TOOL_NAMES) expect(toolTierOf(name)).toBe('read')
    for (const name of WRITE_TOOL_NAMES) expect(toolTierOf(name)).toBe('write')
    expect(toolTierOf('bash')).toBeUndefined()
  })

  it('registers only the read tier by default', async () => {
    expect(await registered()).toEqual(READS)
  })

  it('registers the write tier when enableWriteTools is true', async () => {
    expect(await registered({ enableWriteTools: true })).toEqual([...READS, ...WRITES_WITHOUT_CI].sort())
  })

  it('keeps ci_run behind both enableWriteTools and ci.enabled', async () => {
    const ci = { enabled: true, pollIntervalMs: 0 }
    expect(await registered({ enableWriteTools: true, ci })).toEqual([...READS, ...WRITES_WITHOUT_CI, 'ci_run'].sort())
    expect(await registered({ ci })).toEqual(READS)
  })

  it('classifies every registered tool', async () => {
    const all = await registered({ enableWriteTools: true, ci: { enabled: true, pollIntervalMs: 0 } })
    for (const name of all) expect(toolTierOf(name)).toBeDefined()
  })
})
