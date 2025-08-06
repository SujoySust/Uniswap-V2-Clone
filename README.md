# Uniswap Clone - Hardhat Setup

This project is set up with Hardhat for Ethereum smart contract development.

## Prerequisites

- Node.js (version 20 or 22 recommended, but 21 works with warnings)
- Yarn package manager

## Installation

```bash
yarn install
```

## Available Scripts

### Compilation

```bash
yarn compile
```

Compiles all Solidity contracts and generates TypeScript types.

### Testing

```bash
yarn test
```

Runs all tests in the `test/` directory.

```bash
yarn test:gas
```

Runs tests with gas reporting enabled.

### Deployment

```bash
yarn deploy
```

Deploys contracts using the deploy script in `scripts/deploy.ts`.

### Local Development

```bash
yarn node
```

Starts a local Hardhat network for development and testing.

### Cleanup

```bash
yarn clean
```

Cleans the cache and artifacts directories.

## Project Structure

```
├── contracts/          # Solidity smart contracts
├── test/              # Test files
├── scripts/           # Deployment and utility scripts
├── ignition/          # Hardhat Ignition deployment modules
├── artifacts/         # Compiled contract artifacts
├── cache/             # Hardhat cache
├── typechain-types/   # Generated TypeScript types
└── hardhat.config.ts  # Hardhat configuration
```

## Configuration

The project is configured with:

- Solidity 0.8.28
- TypeScript support
- Ethers.js v6
- TypeChain for type generation
- Chai for testing
- Hardhat Ignition for deployment

## Networks

The default configuration includes:

- `hardhat`: Local development network (chainId: 1337)

## Getting Started

1. **Install dependencies:**

   ```bash
   yarn install
   ```

2. **Compile contracts:**

   ```bash
   yarn compile
   ```

3. **Run tests:**

   ```bash
   yarn test
   ```

4. **Start local network:**

   ```bash
   yarn node
   ```

5. **Deploy contracts:**
   ```bash
   yarn deploy
   ```

## Development Workflow

1. Write your smart contracts in the `contracts/` directory
2. Write tests in the `test/` directory
3. Create deployment scripts in the `scripts/` directory
4. Use `yarn compile` to compile contracts
5. Use `yarn test` to run tests
6. Use `yarn deploy` to deploy contracts

## Troubleshooting

- If you encounter Node.js version warnings, consider using Node.js v20 or v22
- Make sure all dependencies are installed with `yarn install`
- Use `yarn clean` if you encounter compilation issues
