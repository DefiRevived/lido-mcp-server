# Lido MCP Server

MCP (Model Context Protocol) server for Lido staking. Enables AI agents to stake ETH, manage stETH/wstETH positions, and participate in governance via natural language.

## Features

- ✅ Stake ETH → stETH
- ✅ Unstake stETH via withdrawal queue
- ✅ Wrap stETH → wstETH
- ✅ Unwrap wstETH → stETH
- ✅ Query balances (ETH, stETH, wstETH)
- ✅ Calculate staking rewards
- ✅ Vote on Lido DAO governance (Aragon)
- ✅ Dry-run simulation for all write operations

## Quick Start

### Prerequisites

- Node.js 18+
- Ethereum RPC endpoint (Mainnet or Holesky)
- Optional: Private key for signing transactions

### Installation

```bash
git clone https://github.com/yourusername/lido-mcp-server.git
cd lido-mcp-server
npm install
```

### Configuration

Set environment variables:

```bash
export NETWORK=holesky  # or 'mainnet'
export RPC_URL=https://ethereum-holesky-rpc.publicnode.com
export PRIVATE_KEY=your_private_key_here  # Optional (read-only mode without)
export PORT=3000
```

### Run

```bash
npm run build
npm start
```

Server starts on `http://localhost:3000`

### MCP Transport

- SSE endpoint: `GET /sse`
- Message endpoint: `POST /message`

### Usage with Claude/Cursor

Point your MCP-compatible agent to the SSE endpoint:

```
SSE URL: http://localhost:3000/sse
```

Available tools:
- `stake_eth` - Stake ETH
- `unstake_steth` - Unstake stETH
- `wrap_steth` - Wrap stETH to wstETH
- `unwrap_wsteth` - Unwrap wstETH
- `get_balance` - Query balances
- `get_rewards` - Calculate rewards
- `vote_on_governance` - Vote on proposals
- `dry_run` - Simulate transactions

## Example: Stake ETH

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "stake_eth",
  "params": {
    "amount": "1.5",
    "dryRun": true
  }
}
```

## Example: Check Balance

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "get_balance",
  "params": {
    "address": "0xYourAddress"
  }
}
```

## Contract Addresses

### Mainnet
- stETH: `0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84`
- wstETH: `0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0`
- Withdrawal Queue: `0x889edC2eDab5f40e902b864aD4d7AdE5E42c52D9`

### Holesky
- stETH: `0x3e01Fe8c67D60E9387D1A6f4A6a6d01d80C1e607`
- wstETH: `0x25f746BB206043ed99BbE747fB5c2fE79A0f9223`

## Testing

```bash
npm test
```

## Deployment

### Holesky

```bash
npm run deploy:holesky
```

### Mainnet

```bash
npm run deploy:mainnet
```

## License

MIT

## Hackathon

Built for The Synthesis hackathon - Lido MCP track.
