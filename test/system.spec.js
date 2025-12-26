const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Secure Vault System", function () {
  let authManager, vault, signer, user, recipient;

  beforeEach(async function () {
    [signer, user, recipient] = await ethers.getSigners();

    const AuthorizationManager = await ethers.getContractFactory("AuthorizationManager");
    authManager = await AuthorizationManager.deploy(signer.address);
    await authManager.deployed();

    const SecureVault = await ethers.getContractFactory("SecureVault");
    vault = await SecureVault.deploy(authManager.address);
    await vault.deployed();
  });

  it("Should allow deposits", async function () {
    const depositAmount = ethers.utils.parseEther("1");
    await user.sendTransaction({ to: vault.address, value: depositAmount });

    expect(await vault.getBalance()).to.equal(depositAmount);
  });

  it("Should allow authorized withdrawal", async function () {
    const depositAmount = ethers.utils.parseEther("1");
    const withdrawAmount = ethers.utils.parseEther("0.5");
    const authorizationId = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("auth1"));

    // Deposit
    await user.sendTransaction({ to: vault.address, value: depositAmount });

    // Create authorization message
    const message = ethers.utils.keccak256(
      ethers.utils.solidityPack(
        ["address", "address", "uint256", "bytes32"],
        [vault.address, recipient.address, withdrawAmount, authorizationId]
      )
    );
    const signature = await signer.signMessage(ethers.utils.arrayify(message));

    // Withdraw
    await vault.connect(user).withdraw(recipient.address, withdrawAmount, authorizationId, signature);

    expect(await vault.getBalance()).to.equal(depositAmount.sub(withdrawAmount));
  });

  it("Should reject unauthorized withdrawal", async function () {
    const depositAmount = ethers.utils.parseEther("1");
    const withdrawAmount = ethers.utils.parseEther("0.5");
    const authorizationId = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("auth1"));

    await user.sendTransaction({ to: vault.address, value: depositAmount });

    // Wrong signature
    const wrongSignature = "0x" + "00".repeat(65);

    await expect(
      vault.connect(user).withdraw(recipient.address, withdrawAmount, authorizationId, wrongSignature)
    ).to.be.revertedWith("Invalid authorization");
  });

  it("Should prevent reuse of authorization", async function () {
    const depositAmount = ethers.utils.parseEther("1");
    const withdrawAmount = ethers.utils.parseEther("0.5");
    const authorizationId = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("auth1"));

    await user.sendTransaction({ to: vault.address, value: depositAmount });

    const message = ethers.utils.keccak256(
      ethers.utils.solidityPack(
        ["address", "address", "uint256", "bytes32"],
        [vault.address, recipient.address, withdrawAmount, authorizationId]
      )
    );
    const signature = await signer.signMessage(ethers.utils.arrayify(message));

    // First withdrawal
    await vault.connect(user).withdraw(recipient.address, withdrawAmount, authorizationId, signature);

    // Second attempt should fail
    await expect(
      vault.connect(user).withdraw(recipient.address, withdrawAmount, authorizationId, signature)
    ).to.be.revertedWith("Invalid authorization");
  });

  it("Should reject withdrawal exceeding balance", async function () {
    const depositAmount = ethers.utils.parseEther("0.5");
    const withdrawAmount = ethers.utils.parseEther("1");
    const authorizationId = ethers.utils.keccak256(ethers.utils.toUtf8Bytes("auth1"));

    await user.sendTransaction({ to: vault.address, value: depositAmount });

    const message = ethers.utils.keccak256(
      ethers.utils.solidityPack(
        ["address", "address", "uint256", "bytes32"],
        [vault.address, recipient.address, withdrawAmount, authorizationId]
      )
    );
    const signature = await signer.signMessage(ethers.utils.arrayify(message));

    await expect(
      vault.connect(user).withdraw(recipient.address, withdrawAmount, authorizationId, signature)
    ).to.be.revertedWith("Insufficient balance");
  });
});