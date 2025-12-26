const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Authorization-Governed Vault System", function () {
  let deployer, recipient;
  let authManager, vault;

  const amount = ethers.utils.parseEther("1");

  beforeEach(async function () {
    [deployer, recipient] = await ethers.getSigners();

    const AuthorizationManager = await ethers.getContractFactory("AuthorizationManager");
    authManager = await AuthorizationManager.deploy(deployer.address);
    await authManager.deployed();

    const SecureVault = await ethers.getContractFactory("SecureVault");
    vault = await SecureVault.deploy(authManager.address);
    await vault.deployed();

    // Fund vault
    await deployer.sendTransaction({
      to: vault.address,
      value: ethers.utils.parseEther("5"),
    });
  });

  function getAuthHash(chainId, vaultAddr, recipientAddr, amount, nonce) {
    return ethers.utils.keccak256(
      ethers.utils.solidityPack(
        ["uint256", "address", "address", "uint256", "uint256"],
        [chainId, vaultAddr, recipientAddr, amount, nonce]
      )
    );
  }

  it("allows withdrawal with valid authorization", async function () {
    const chainId = (await ethers.provider.getNetwork()).chainId;
    const nonce = 1;

    const authHash = getAuthHash(
      chainId,
      vault.address,
      recipient.address,
      amount,
      nonce
    );

    const signature = await deployer.signMessage(
      ethers.utils.arrayify(authHash)
    );

    const vaultBefore = await ethers.provider.getBalance(vault.address);
    const recipientBefore = await ethers.provider.getBalance(recipient.address);

    await vault.withdraw(recipient.address, amount, nonce, signature);

    const vaultAfter = await ethers.provider.getBalance(vault.address);
    const recipientAfter = await ethers.provider.getBalance(recipient.address);

    expect(vaultBefore.sub(vaultAfter).eq(amount)).to.be.true;
    expect(recipientAfter.sub(recipientBefore).eq(amount)).to.be.true;
  });

  it("rejects reused authorization (replay protection)", async function () {
    const chainId = (await ethers.provider.getNetwork()).chainId;
    const nonce = 42;

    const authHash = getAuthHash(
      chainId,
      vault.address,
      recipient.address,
      amount,
      nonce
    );

    const signature = await deployer.signMessage(
      ethers.utils.arrayify(authHash)
    );

    // First withdrawal succeeds
    await vault.withdraw(recipient.address, amount, nonce, signature);

    // Second withdrawal must revert
    let reverted = false;
    try {
      await vault.withdraw(recipient.address, amount, nonce, signature);
    } catch (err) {
      reverted = true;
    }

    expect(reverted).to.equal(true);
  });
});
