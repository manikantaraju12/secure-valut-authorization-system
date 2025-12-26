const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();

  console.log("Deploying contracts with the account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // Deploy AuthorizationManager
  const AuthorizationManager = await ethers.getContractFactory("AuthorizationManager");
  const signer = deployer.address; // For simplicity, use deployer as signer
  const authManager = await AuthorizationManager.deploy(signer);
  await authManager.deployed();
  console.log("AuthorizationManager deployed to:", authManager.address);

  // Deploy SecureVault
  const SecureVault = await ethers.getContractFactory("SecureVault");
  const vault = await SecureVault.deploy(authManager.address);
  await vault.deployed();
  console.log("SecureVault deployed to:", vault.address);

  console.log("Network:", (await ethers.provider.getNetwork()).name);
  console.log("Chain ID:", (await ethers.provider.getNetwork()).chainId);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });