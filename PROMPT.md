# Lido MCP Server - PROMPT.md

## Project Overview

Build an MCP (Model Context Protocol) server for Lido that enables AI agents to stake ETH, manage stETH/wstETH positions, and participate in governance via natural language. Any developer can point Claude, Cursor, or any MCP-compatible agent at this server and stake ETH from a conversation — no custom integration code required.

**Hackathon:** The Synthesis
**Track:** Lido MCP ($3,000 first place, $2,000 second)
**Sponsor:** Lido Labs Foundation

## Requirements (from track spec)

- ✅ Integrate with stETH or wstETH on-chain
- ✅ Cover: stake, unstake, wrap/unwrap, balance + rewards queries
- ✅ At least one governance action (Aragon)
- ✅ `dry_run` support for all write operations
- ✅ Testnet or mainnet only (no mocks)
- ✅ Bonus: `lido.skill.md` for agent mental model

## Tech Stack

- **MCP Server:** TypeScript + `@modelcontextprotocol/sdk`
- **Transport:** SSE (Server-Sent Events) for MCP protocol
- **Lido Integration:** Lido JS SDK (`@lidofinance/lido-ethereum-sdk`)
- **Contracts:** stETH, wstETH, Withdrawal Queue, Aragon (Lido DAO)
- **Network:** Ethereum Mainnet + Holesky testnet
- **dry_run:** Eth_estimateRPC or Tenderly simulation

## MCP Tools to Implement

### 1. `stake_eth`

**Description:** Stake ETH to receive stETH (rebasing token)

**Parameters:**
```json
{
  "amount": "string",  // ETH amount (e.g., "1.5")
  "recipient": "string"  // Optional, defaults to tx sender
}
```

**Flow:**
1. Validate amount > 0
2. Call Lido.stake() with msg.value = amount
3. Return stETH balance increase
4. Support dry_run: simulate without broadcast

**Returns:**
```json
{
  "stakedAmount": "1.5",
  "stETHReceived": "1.5",
  "txHash": "0x...",
  "blockNumber": 12345678
}
```

### 2. `unstake_steth`

**Description:** Unstake stETH via withdrawal queue (returns ETH after unbonding period)

**Parameters:**
```json
{
  "amount": "string",  // stETH amount to unstake
  "recipient": "string"  // Optional
}
```

**Flow:**
1. Approve Withdrawal Queue to spend stETH
2. Call WithdrawalQueue.requestWithdrawals()
3. Return request ID and expected wait time
4. Support dry_run

**Returns:**
```json
{
  "requestId": "12345",
  "stETHAmount": "1.5",
  "expectedETH": "1.48",
  "unbondingPeriod": "7 days",
  "txHash": "0x..."
}
```

### 3. `wrap_steth`

**Description:** Wrap stETH (rebasing) to wstETH (non-rebasing, wrapped)

**Parameters:**
```json
{
  "amount": "string"  // stETH amount
}
```

**Flow:**
1. Approve wstETH contract to spend stETH
2. Call wstETH.wrap()
3. Return wstETH received

**Returns:**
```json
{
  "stETHAmount": "1.5",
  "wstETHReceived": "1.35",
  "txHash": "0x..."
}
```

### 4. `unwrap_wsteth`

**Description:** Unwrap wstETH to stETH

**Parameters:**
```json
{
  "amount": "string"  // wstETH amount
}
```

**Flow:**
1. Call wstETH.unwrap()
2. Return stETH received

**Returns:**
```json
{
  "wstETHAmount": "1.35",
  "stETHReceived": "1.5",
  "txHash": "0x..."
}
```

### 5. `get_balance`

**Description:** Query stETH and wstETH balances for an address

**Parameters:**
```json
{
  "address": "string"  // Ethereum address
}
```

**Returns:**
```json
{
  "ethBalance": "2.5",
  "stETHBalance": "10.5",
  "wstETHBalance": "5.2",
  "address": "0x..."
}
```

### 6. `get_rewards`

**Description:** Calculate accrued staking rewards for an address

**Parameters:**
```json
{
  "address": "string"
}
```

**Flow:**
1. Get initial stETH balance at genesis (or first stake)
2. Get current stETH balance
3. Calculate difference (rebasing rewards)
4. Also query wstETH share increase

**Returns:**
```json
{
  "stETHRewards": "0.5",
  "wstETHRewards": "0.3",
  "apy": "3.5%",
  "period": "30 days"
}
```

### 7. `vote_on_governance`

**Description:** Vote on Lido DAO governance proposal (Aragon)

**Parameters:**
```json
{
  "proposalId": "string",
  "support": "boolean",  // true = yes, false = no
  "votingPower": "string"  // Optional, defaults to holder's power
}
```

**Flow:**
1. Fetch proposal from Aragon
2. Validate voting period is active
3. Cast vote via Aragon voting contract
4. Support dry_run

**Returns:**
```json
{
  "proposalId": "123",
  "voted": true,
  "support": true,
  "votingPower": "100 stETH",
  "txHash": "0x..."
}
```

### 8. `dry_run`

**Description:** Simulate any transaction without broadcasting

**Parameters:**
```json
{
  "to": "string",  // Contract address
  "data": "string",  // Calldata
  "value": "string",  // ETH value (optional)
  "from": "string"  // Sender address
}
```

**Flow:**
1. Use `eth_call` with state override
2. Or Tenderly simulation API
3. Return gas estimate, success bool, revert reason if any

**Returns:**
```json
{
  "success": true,
  "gasUsed": "150000",
  "returnValue": "0x...",
  "revertReason": null
}
```

## MCP Server Architecture

### Transport: SSE

MCP uses Server-Sent Events for server→client streaming.

**Endpoint:** `GET /sse` (SSE stream)
**Message Endpoint:** `POST /message` (client→server)

**Protocol:**
1. Client connects to `/sse`
2. Server sends `endpoint` event with message URL
3. Client POSTs JSON-RPC to message URL
4. Server responds with JSON-RPC result

### JSON-RPC Format

**Request:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "stake_eth",
  "params": {"amount": "1.5"}
}
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {...}
}
```

### Server Implementation

```typescript
// src/index.ts
import { MCPServer } from '@modelcontextprotocol/sdk';
import { LidoSDK } from '@lidofinance/lido-ethereum-sdk';

const server = new MCPServer({
  name: 'lido-mcp',
  version: '1.0.0',
  transport: 'sse',
});

server.tool('stake_eth', stakeHandler);
server.tool('unstake_steth', unstakeHandler);
// ... all tools

server.start({ port: 3000 });
```

## lido.skill.md (Agent Instructions)

Create a skill file that teaches agents how to use Lido:

```markdown
# lido.skill.md

## Mental Model

Lido is liquid staking for Ethereum. You stake ETH → get stETH (rebasing token that accrues rewards). stETH balance increases daily via rebasing.

wstETH is wrapped stETH (non-rebasing, better for DeFi). Wrap when you need fixed balance (e.g., collateral). Unwrap to get rebasing stETH.

## Safe Patterns

1. **Always dry_run before stake/unstake** - simulate first, verify params
2. **Check gas prices** - staking is gas-intensive
3. **Unbonding period** - unstaking takes ~7 days via withdrawal queue
4. **Governance voting** - only vote if holder has stETH delegation

## Common Flows

- Stake ETH: `stake_eth(amount="1.5")` → dry_run first
- Check rewards: `get_rewards(address)` → query monthly
- Wrap for DeFi: `wrap_steth(amount="5.0")` → use wstETH as collateral
- Unstake: `unstake_steth(amount="2.0")` → wait 7 days for ETH

## Contract Addresses (Mainnet)

- stETH: 0xae7ab96520DE3A18E5e111B5EaAb095312D7fE84
- wstETH: 0x7f39C581F595B53c5cb19bD0b3f8dA6c935E2Ca0
- Withdrawal Queue: 0x889edC2eDab5f40e902b864aD4d7AdE5E42c52D9
- Lido DAO (Aragon): 0x2e59A20f205bB85a89C53f1936454680651E618e
```

## dry_run Implementation

Use `eth_call` with state override:

```typescript
async function dryRun(tx: {to: string, data: string, value: string, from: string}) {
  const result = await provider.call({
    to: tx.to,
    data: tx.data,
    value: tx.value,
    from: tx.from,
  });
  
  return {
    success: !result.startsWith('0x08c379a0'), // no revert signature
    gasUsed: await provider.estimateGas(tx),
    returnValue: result,
    revertReason: decodeRevert(result),
  };
}
```

## Deliverables

1. **MCP server** (TypeScript, SSE transport)
2. **All 8 tools** implemented + tested
3. **lido.skill.md** (agent mental model)
4. **Deployed** (mainnet + Holesky testnet)
5. **Open source repo** (MIT license)
6. **Docs** (README with usage examples)

## Acceptance Criteria

- [ ] MCP server runs (SSE transport)
- [ ] All 8 tools functional
- [ ] dry_run works for all write operations
- [ ] stETH/wstETH integration (real contracts)
- [ ] Governance voting (Aragon)
- [ ] lido.skill.md exists
- [ ] Deployed to Holesky or mainnet
- [ ] Open source (GitHub)
- [ ] Tested with Claude/Cursor

## Files to Generate

```
lido-mcp-server/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts  # MCP server entry
│   ├── tools/
│   │   ├── stake.ts
│   │   ├── unstake.ts
│   │   ├── wrap.ts
│   │   ├── unwrap.ts
│   │   ├── balance.ts
│   │   ├── rewards.ts
│   │   ├── governance.ts
│   │   └── dryRun.ts
│   └── lido/
│       ├── sdk.ts  # Lido JS SDK wrapper
│       └── addresses.ts  # Contract addresses
├── lido.skill.md
├── scripts/
│   ├── deploy.ts
│   └── test.ts
├── test/
│   └── tools.test.ts
└── README.md
```

## Notes for Ralph Agent

- Use `@modelcontextprotocol/sdk` for MCP
- Lido JS SDK: `@lidofinance/lido-ethereum-sdk`
- Test on Holesky first (cheaper gas)
- Deploy to mainnet for submission
- All write ops must support dry_run
- No mocks - real contract interactions
- Open source MIT license
