const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("Deploying EncryptedTarot contract...");

  // Get deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying with account:", deployer.address);

  // Get account balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  // Deploy contract
  const EncryptedTarot = await hre.ethers.getContractFactory("EncryptedTarot");
  const encryptedTarot = await EncryptedTarot.deploy();

  await encryptedTarot.waitForDeployment();

  const contractAddress = await encryptedTarot.getAddress();
  console.log("EncryptedTarot deployed to:", contractAddress);

  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: contractAddress,
    deployer: deployer.address,
    deploymentTime: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber()
  };

  // Create deployments directory if it doesn't exist
  if (!fs.existsSync("./deployments")) {
    fs.mkdirSync("./deployments");
  }

  fs.writeFileSync(
    `./deployments/${hre.network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\nDeployment info saved to:", `deployments/${hre.network.name}.json`);

  // Wait for block confirmations before verification
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\nWaiting for block confirmations...");
    await encryptedTarot.deploymentTransaction().wait(6);

    console.log("\nVerifying contract on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log("Contract verified successfully!");
    } catch (error) {
      console.log("Verification failed:", error.message);
    }
  }

  // Display contract info
  console.log("\n========================================");
  console.log("Contract Information:");
  console.log("========================================");
  console.log("Total Cards:", await encryptedTarot.TOTAL_CARDS());
  console.log("Reading Counter:", await encryptedTarot.readingCounter());
  console.log("========================================\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
