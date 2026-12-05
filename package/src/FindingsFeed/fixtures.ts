import type { Finding, FindingsAgent } from './findings-feed';

export const FINDINGS_NOW = new Date('2026-12-05T12:00:00Z').getTime();

export const FINDINGS_AGENTS: FindingsAgent[] = [
  {
    id: 'auditor',
    name: 'Auditor',
    color: 'orange',
    step: 'Tracing calls in Vault.withdraw',
    done: 5,
    total: 24,
  },
  {
    id: 'fuzzer',
    name: 'Fuzzer',
    color: 'gray',
    step: 'Fuzzing transfer with 10k inputs',
    done: 4,
    total: 18,
  },
  {
    id: 'prover',
    name: 'Prover',
    color: 'blue',
    step: 'Proving totalSupply invariant',
    done: 2,
    total: 12,
  },
  {
    id: 'gas',
    name: 'gas-review',
    displayName: 'Gas review',
    color: 'teal',
    step: 'All checks done',
    done: 10,
    total: 10,
  },
];

export const FINDINGS: Finding[] = [
  {
    id: 'immutable',
    severity: 'note',
    title: 'Constant could be immutable',
    agentId: 'gas',
    path: 'contracts/Pool.sol',
    line: 12,
    at: FINDINGS_NOW - 45_000,
  },
  {
    id: 'reentrancy',
    severity: 'critical',
    title: 'Reentrancy in withdraw()',
    agentId: 'auditor',
    path: 'contracts/Vault.sol',
    line: 142,
    at: FINDINGS_NOW - 3_000,
  },
  {
    id: 'transfer',
    severity: 'warning',
    title: 'Return value of transfer not checked',
    agentId: 'fuzzer',
    path: 'contracts/Token.sol',
    line: 88,
    at: FINDINGS_NOW - 1_000,
  },
];
