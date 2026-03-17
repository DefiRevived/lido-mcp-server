import { describe, it } from 'node:test';
import assert from 'node:assert';
import { LidoSDK } from '../src/lido/sdk.js';
import { ethers } from 'ethers';

// Test configuration
const HOLESKY_RPC = 'https://ethereum-holesky-rpc.publicnode.com';

describe('Lido MCP Tools', () => {
  const sdk = new LidoSDK({
    network: 'holesky',
    rpcUrl: HOLESKY_RPC,
  });

  describe('dry_run', () => {
    it('should return simulation result', async () => {
      const result = await sdk.dryRun({
        to: '0x3e01Fe8c67D60E9387D1A6f4A6a6d01d80C1e607',
        data: '0x',
        from: '0x0000000000000000000000000000000000000001',
      });
      assert.ok(typeof result.success === 'boolean', 'Success should be boolean');
      assert.ok(typeof result.gasUsed === 'string', 'Gas used should be string');
    });
  });

  describe('get_balance', () => {
    it('should return balance for zero address', async () => {
      // Use ZeroAddress which has valid checksum
      const result = await sdk.getstETHBalance(ethers.ZeroAddress);
      assert.ok(typeof result === 'bigint', 'Balance should be bigint');
      assert.ok(result >= 0n, 'Balance should be non-negative');
    });
  });
});
