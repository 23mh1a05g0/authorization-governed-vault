const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const network = await deployer.provider.getNetwork();

  console.log("Deployer:", deployer.address);
  console.log("Chain ID:", network.chainId);

  // Deploy AuthorizationManager
  const AuthorizationManager = await hre.ethers.getContractFactory("AuthorizationManager");
  const authManager = await AuthorizationManager.deploy(deployer.address);
  await authManager.deployed();

  console.log("AuthorizationManager deployed at:", authManager.address);

  // Deploy SecureVault
  const SecureVault = await hre.ethers.getContractFactory("SecureVault");
  const vault = await SecureVault.deploy(authManager.address);
  await vault.deployed();

  console.log("SecureVault deployed at:", vault.address);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
