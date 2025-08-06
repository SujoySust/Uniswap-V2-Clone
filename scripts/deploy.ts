import { ethers } from "hardhat";

async function main() {
  console.log("Deploying Uniswap V2 contracts...");

  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Deploy WETH
  const WETH9 = await ethers.getContractFactory("WETH9");
  const weth = await WETH9.deploy();
  await weth.waitForDeployment();
  console.log("WETH deployed to:", await weth.getAddress());

  // Deploy Factory
  const UniswapV2Factory = await ethers.getContractFactory("UniswapV2Factory");
  const factory = await UniswapV2Factory.deploy(deployer.address);
  await factory.waitForDeployment();
  console.log("UniswapV2Factory deployed to:", await factory.getAddress());

  // Deploy Router
  const UniswapV2Router02 = await ethers.getContractFactory(
    "UniswapV2Router02"
  );
  const router = await UniswapV2Router02.deploy(
    await factory.getAddress(),
    await weth.getAddress()
  );
  await router.waitForDeployment();
  console.log("UniswapV2Router02 deployed to:", await router.getAddress());

  // Deploy some test tokens
  const ERC20Mock = await ethers.getContractFactory("ERC20Mock");
  const token0 = await ERC20Mock.deploy("Token0", "TK0");
  await token0.waitForDeployment();
  console.log("Token0 deployed to:", await token0.getAddress());

  const token1 = await ERC20Mock.deploy("Token1", "TK1");
  await token1.waitForDeployment();
  console.log("Token1 deployed to:", await token1.getAddress());

  // Mint some tokens to deployer
  await token0.mint(deployer.address, ethers.parseEther("10000"));
  await token1.mint(deployer.address, ethers.parseEther("10000"));

  console.log("\nDeployment Summary:");
  console.log("===================");
  console.log("WETH:", await weth.getAddress());
  console.log("Factory:", await factory.getAddress());
  console.log("Router:", await router.getAddress());
  console.log("Token0:", await token0.getAddress());
  console.log("Token1:", await token1.getAddress());
  console.log("Deployer:", deployer.address);
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
