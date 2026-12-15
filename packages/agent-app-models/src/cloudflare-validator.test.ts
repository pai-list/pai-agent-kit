import { describe, expect, it } from 'vitest';
import { CloudflareValidator, validateCloudflareConfig } from './cloudflare-validator';

describe('CloudflareValidator', () => {
  it('validates worker config without durable_objects (verifies D1, KV, vars, and return value)', () => {
    const validator = new CloudflareValidator();
    const result = validator.validateCloudflareConfig({
      name: 'pai-worker',
      main: 'src/index.ts',
      compatibility_date: '2026-01-01',
      d1_databases: [
        {
          binding: 'DB_SKILLS',
          database_name: 'pai-skills',
          database_id: 'db-123',
        },
      ],
      kv_namespaces: [
        {
          binding: 'CACHE_KV',
          id: 'kv-123',
          preview_id: 'kv-preview-123',
        },
      ],
      vars: {
        API_KEY: 'should-be-secret',
      },
    });

    expect(result).toBeDefined();
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings.some((w) => w.includes('API_KEY'))).toBe(true);
  });

  it('flags missing required fields and validates durable_objects when provided', () => {
    const result = validateCloudflareConfig({
      name: '',
      main: '',
      compatibility_date: 'bad-date',
      durable_objects: {
        bindings: [{ name: 'INBOX', class_name: 'AgentInbox' }],
      },
    });

    expect(result.valid).toBe(false);
    expect(result.errors).toContain('Missing required field: name');
    expect(result.errors).toContain('Missing required field: main (entry point)');
    expect(result.errors).toContain('compatibility_date must be in YYYY-MM-DD format');
    expect(result.riskScore).toBeGreaterThan(0);
  });
});
