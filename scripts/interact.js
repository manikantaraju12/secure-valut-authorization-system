const { ethers } = require("hardhat");

async function main() {
  // Connect to local network
  const provider = new ethers.providers.JsonRpcProvider("http://localhost:8545");
  const signer = provider.getSigner();

  console.log("🔗 Connected to local Hardhat network");

  // Contract addresses (update these with your deployed addresses)
  const authManagerAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const vaultAddress = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

  // Get contract instances
  const authManager = await ethers.getContractAt("AuthorizationManager", authManagerAddress, signer);
  const vault = await ethers.getContractAt("SecureVault", vaultAddress, signer);

  console.log("📋 AuthorizationManager:", authManagerAddress);
  console.log("🏦 SecureVault:", vaultAddress);

  // Example: Deposit 1 ETH
  const depositAmount = ethers.utils.parseEther("1");
  const depositTx = await signer.sendTransaction({
    to: vaultAddress,
    value: depositAmount
  });
  await depositTx.wait();
  console.log("💰 Deposited 1 ETH to vault");

  // Check balance
  const balance = await vault.getBalance();
  console.log("💵 Vault balance:", ethers.utils.formatEther(balance), "ETH");

  // Example authorization flow would go here...
  console.log("✅ System ready for authorized withdrawals!");
}

main().catch(console.error);