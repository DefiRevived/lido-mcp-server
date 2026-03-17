import { describe, it } from 'node:test';
import assert from 'node:assert';
import { LidoSDK } from '../src/lido/sdk.js';

// Test configuration
const HOLESKY_RPC = 'https://ethereum-handlesky-rpc.publicnode.com';

describe('Lido MCP Tools', () => {
  const sdk = new LidoSDK({
    network: 'holesky',
    rpcUrl: HOLESKY_RPC,
  });

  describe('get_balance', () => {
    it('should return balance for a valid address', async () => {
      // Test with Lido stETH contract address
      const result = await sdk.getstETHBalance('0x3e01Fe8c67D60E9387D1A6f4A6a6d01d80C1e607');
      assert.ok(typeof result === 'bigint', 'Balance should be bigint');
    });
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
});
