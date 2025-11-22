const hre = require("hardhat");
const fs = require("fs");

async function main() {
  console.log("Deploying EncryptedTarotFHE contract...");

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Balance:", hre.ethers.formatEther(balance), "ETH");

  const Contract = await hre.ethers.getContractFactory("EncryptedTarotFHE");
  const instance = await Contract.deploy();
  await instance.waitForDeployment();

  const contractAddress = await instance.getAddress();
  console.log("EncryptedTarotFHE deployed to:", contractAddress);

  const info = {
    network: hre.network.name,
    contract: "EncryptedTarotFHE",
    contractAddress,
    deployer: deployer.address,
    deploymentTime: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber()
  };

  if (!fs.existsSync("./deployments")) {
    fs.mkdirSync("./deployments");
  }
  fs.writeFileSync(
    `./deployments/${hre.network.name}-fhe.json`,
    JSON.stringify(info, null, 2)
  );
  console.log("Saved deployment info to deployments/" + `${hre.network.name}-fhe.json`);

  if (hre.network.name === "sepolia") {
    console.log("\nVerifying on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: []
      });
      console.log("Verified successfully");
    } catch (err) {
      console.warn("Verification skipped/failed:", err.message);
    }
  } else {
    console.log("Skipping Etherscan verification for network:", hre.network.name);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
