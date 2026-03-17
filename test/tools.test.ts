import { describe, it } from 'node:test';
import assert from 'node:assert';
import { LidoSDK } from '../src/lido/sdk.js';

// Test configuration
const HOLESKY_RPC = 'https://ethereum-holesky-rpc.publicnode.com';

describe('Lido MCP Tools', () => {
  describe('LidoSDK initialization', () => {
    it('should create SDK instance for holesky', () => {
      const sdk = new LidoSDK({
        network: 'holesky',
        rpcUrl: HOLESKY_RPC,
      });
      assert.ok(sdk instanceof LidoSDK, 'SDK should be instance of LidoSDK');
    });
  });

  describe('dry_run', () => {
    it('should return simulation result', async () => {
      const sdk = new LidoSDK({
        network: 'holesky',
        rpcUrl: HOLESKY_RPC,
      });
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
