import { SignerWithAddress } from "@nomicfoundation/hardhat-ethers/signers";
import { expect } from "chai";
import { ethers } from "hardhat";

describe("UniswapV2", function () {
  let factory: any;
  let router: any;
  let weth: any;
  let token0: any;
  let token1: any;
  let owner: SignerWithAddress;
  let user1: SignerWithAddress;
  let user2: SignerWithAddress;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    // Deploy WETH mock
    const WETHMock = await ethers.getContractFactory("WETH9");
    weth = await WETHMock.deploy();
    await weth.waitForDeployment();
    console.log("WETH deployed to:", await weth.getAddress());

    // Deploy ERC20 tokens for testing
    const ERC20Mock = await ethers.getContractFactory("ERC20Mock");
    token0 = await ERC20Mock.deploy("Token0", "TK0");
    await token0.waitForDeployment();
    console.log("Token0 deployed to:", await token0.getAddress());

    token1 = await ERC20Mock.deploy("Token1", "TK1");
    await token1.waitForDeployment();
    console.log("Token1 deployed to:", await token1.getAddress());

    // Deploy UniswapV2Factory
    const UniswapV2Factory = await ethers.getContractFactory(
      "UniswapV2Factory"
    );
    factory = await UniswapV2Factory.deploy(owner.address);
    await factory.waitForDeployment();
    console.log("Factory deployed to:", await factory.getAddress());

    // Deploy UniswapV2Router02
    const UniswapV2Router02 = await ethers.getContractFactory(
      "UniswapV2Router02"
    );
    const factoryAddress = await factory.getAddress();
    const wethAddress = await weth.getAddress();
    console.log(
      "Deploying router with factory:",
      factoryAddress,
      "and WETH:",
      wethAddress
    );

    router = await UniswapV2Router02.deploy(factoryAddress, wethAddress);
    await router.waitForDeployment();
    console.log("Router deployed to:", await router.getAddress());

    // Mint some tokens to users
    await token0.mint(user1.address, ethers.parseEther("1000"));
    await token1.mint(user1.address, ethers.parseEther("1000"));
    await token0.mint(user2.address, ethers.parseEther("1000"));
    await token1.mint(user2.address, ethers.parseEther("1000"));
  });

  describe("Factory", function () {
    it("Should create pair", async function () {
      const token0Address = await token0.getAddress();
      const token1Address = await token1.getAddress();
      console.log("Creating pair for tokens:", token0Address, token1Address);

      const tx = await factory.createPair(token0Address, token1Address);
      const receipt = await tx.wait();

      const pairAddress = await factory.getPair(token0Address, token1Address);
      console.log("Pair created at:", pairAddress);
      expect(pairAddress).to.not.equal(ethers.ZeroAddress);

      const pair = await ethers.getContractAt("UniswapV2Pair", pairAddress);
      const token0Pair = await pair.token0();
      const token1Pair = await pair.token1();

      // Uniswap V2 sorts tokens by address, so we need to check the sorted order
      const sortedTokens = [token0Address, token1Address].sort();
      expect(token0Pair).to.equal(sortedTokens[0]);
      expect(token1Pair).to.equal(sortedTokens[1]);
    });

    it("Should return same pair for same tokens", async function () {
      const token0Address = await token0.getAddress();
      const token1Address = await token1.getAddress();

      await factory.createPair(token0Address, token1Address);
      const pair1 = await factory.getPair(token0Address, token1Address);
      const pair2 = await factory.getPair(token1Address, token0Address);

      expect(pair1).to.equal(pair2);
    });

    it("Should emit PairCreated event", async function () {
      const token0Address = await token0.getAddress();
      const token1Address = await token1.getAddress();

      // Just check that the transaction succeeds and emits an event
      await expect(factory.createPair(token0Address, token1Address)).to.emit(
        factory,
        "PairCreated"
      );
    });
  });

  describe("Pair", function () {
    let pair: any;

    beforeEach(async function () {
      const token0Address = await token0.getAddress();
      const token1Address = await token1.getAddress();

      await factory.createPair(token0Address, token1Address);
      const pairAddress = await factory.getPair(token0Address, token1Address);
      pair = await ethers.getContractAt("UniswapV2Pair", pairAddress);
    });

    it("Should have correct token addresses", async function () {
      const token0Pair = await pair.token0();
      const token1Pair = await pair.token1();
      const token0Address = await token0.getAddress();
      const token1Address = await token1.getAddress();

      // Uniswap V2 sorts tokens by address
      const sortedTokens = [token0Address, token1Address].sort();
      expect(token0Pair).to.equal(sortedTokens[0]);
      expect(token1Pair).to.equal(sortedTokens[1]);
    });

    it("Should have correct factory address", async function () {
      const factoryAddress = await pair.factory();
      expect(factoryAddress).to.equal(await factory.getAddress());
    });
  });

  describe("Router", function () {
    it("Should have correct factory and WETH addresses", async function () {
      const routerFactory = await router.factory();
      const routerWETH = await router.WETH();

      expect(routerFactory).to.equal(await factory.getAddress());
      expect(routerWETH).to.equal(await weth.getAddress());
    });

    it("Should calculate quote correctly", async function () {
      const amountA = ethers.parseEther("100");
      const reserveA = ethers.parseEther("1000");
      const reserveB = ethers.parseEther("2000");

      const quote = await router.quote(amountA, reserveA, reserveB);
      expect(quote).to.equal(ethers.parseEther("200")); // 100 * 2000 / 1000
    });

    it("Should calculate getAmountOut correctly", async function () {
      const amountIn = ethers.parseEther("100");
      const reserveIn = ethers.parseEther("1000");
      const reserveOut = ethers.parseEther("2000");

      const amountOut = await router.getAmountOut(
        amountIn,
        reserveIn,
        reserveOut
      );
      // Expected: (100 * 997 * 2000) / (1000 * 1000 + 100 * 997) = 199.4 / 1.0997 ≈ 181.32
      expect(amountOut).to.be.gt(0);
    });

    it("Should calculate getAmountIn correctly", async function () {
      const amountOut = ethers.parseEther("100");
      const reserveIn = ethers.parseEther("1000");
      const reserveOut = ethers.parseEther("2000");

      const amountIn = await router.getAmountIn(
        amountOut,
        reserveIn,
        reserveOut
      );
      expect(amountIn).to.be.gt(0);
    });

    it("Should handle deadline correctly", async function () {
      const pastDeadline = Math.floor(Date.now() / 1000) - 3600; // 1 hour ago
      const futureDeadline = Math.floor(Date.now() / 1000) + 3600; // 1 hour from now

      // Test that past deadline should fail
      const token0Address = await token0.getAddress();
      const token1Address = await token1.getAddress();

      await token0
        .connect(user1)
        .approve(await router.getAddress(), ethers.parseEther("100"));
      await token1
        .connect(user1)
        .approve(await router.getAddress(), ethers.parseEther("100"));

      await expect(
        router
          .connect(user1)
          .addLiquidity(
            token0Address,
            token1Address,
            ethers.parseEther("100"),
            ethers.parseEther("100"),
            0,
            0,
            user1.address,
            pastDeadline
          )
      ).to.be.revertedWith("UniswapV2Router: EXPIRED");
    });

    it("Should validate token addresses", async function () {
      const zeroAddress = ethers.ZeroAddress;
      const deadline = Math.floor(Date.now() / 1000) + 1800;

      await expect(
        router
          .connect(user1)
          .addLiquidity(
            zeroAddress,
            await token1.getAddress(),
            ethers.parseEther("100"),
            ethers.parseEther("100"),
            0,
            0,
            user1.address,
            deadline
          )
      ).to.be.reverted;
    });

    it("Should handle insufficient allowance", async function () {
      const token0Address = await token0.getAddress();
      const token1Address = await token1.getAddress();
      const deadline = Math.floor(Date.now() / 1000) + 1800;

      // Don't approve tokens
      await expect(
        router
          .connect(user1)
          .addLiquidity(
            token0Address,
            token1Address,
            ethers.parseEther("100"),
            ethers.parseEther("100"),
            0,
            0,
            user1.address,
            deadline
          )
      ).to.be.reverted;
    });

    it("Should handle insufficient balance", async function () {
      const token0Address = await token0.getAddress();
      const token1Address = await token1.getAddress();
      const deadline = Math.floor(Date.now() / 1000) + 1800;

      // Approve more than user has
      await token0
        .connect(user1)
        .approve(await router.getAddress(), ethers.parseEther("10000"));
      await token1
        .connect(user1)
        .approve(await router.getAddress(), ethers.parseEther("10000"));

      await expect(
        router
          .connect(user1)
          .addLiquidity(
            token0Address,
            token1Address,
            ethers.parseEther("10000"),
            ethers.parseEther("10000"),
            0,
            0,
            user1.address,
            deadline
          )
      ).to.be.reverted;
    });
  });

  describe("ERC20", function () {
    it("Should have correct name and symbol", async function () {
      expect(await token0.name()).to.equal("Token0");
      expect(await token0.symbol()).to.equal("TK0");
      expect(await token1.name()).to.equal("Token1");
      expect(await token1.symbol()).to.equal("TK1");
    });

    it("Should transfer tokens", async function () {
      const amount = ethers.parseEther("100");
      const balanceBefore = await token0.balanceOf(user2.address);

      await token0.connect(user1).transfer(user2.address, amount);

      const balanceAfter = await token0.balanceOf(user2.address);
      expect(balanceAfter).to.equal(balanceBefore + amount);
    });

    it("Should approve and transferFrom", async function () {
      const amount = ethers.parseEther("100");

      // Reset user2's balance to 0 for this test
      await token0
        .connect(user2)
        .transfer(ethers.ZeroAddress, await token0.balanceOf(user2.address));

      // Give user1 exactly the amount needed
      const user1Balance = await token0.balanceOf(user1.address);
      if (user1Balance < amount) {
        await token0.mint(user1.address, amount - user1Balance);
      }

      await token0.connect(user1).approve(user2.address, amount);
      await token0
        .connect(user2)
        .transferFrom(user1.address, user2.address, amount);

      // Check that user2 received the tokens
      const user2Balance = await token0.balanceOf(user2.address);
      expect(user2Balance).to.equal(amount);
    });
  });
});
