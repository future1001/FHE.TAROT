const hre = require("hardhat");

async function main() {
  console.log("Testing network connection...\n");

  try {
    // Get provider
    const provider = hre.ethers.provider;

    // Test connection
    console.log("Network:", hre.network.name);
    console.log("RPC URL:", hre.network.config.url);

    // Get latest block
    console.log("\nFetching latest block...");
    const blockNumber = await provider.getBlockNumber();
    console.log("✅ Current block number:", blockNumber);

    // Get network info
    const network = await provider.getNetwork();
    console.log("✅ Chain ID:", network.chainId.toString());

    // Test account
    if (process.env.PRIVATE_KEY) {
      const [deployer] = await hre.ethers.getSigners();
      console.log("\nDeployer address:", deployer.address);

      const balance = await provider.getBalance(deployer.address);
      console.log("Balance:", hre.ethers.formatEther(balance), "ETH");

      if (balance === 0n) {
        console.log("\n⚠️  WARNING: Account has 0 ETH!");
        console.log("Please fund your account before deploying:");
        console.log("- Get Sepolia ETH from: https://sepoliafaucet.com/");
        console.log("- Or use: https://www.alchemy.com/faucets/ethereum-sepolia");
      } else {
        console.log("✅ Account is funded and ready!");
      }
    } else {
      console.log("\n⚠️  No PRIVATE_KEY found in .env");
    }

    console.log("\n✅ Network connection test passed!");

  } catch (error) {
    console.error("\n❌ Network connection test failed!");
    console.error("Error:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
