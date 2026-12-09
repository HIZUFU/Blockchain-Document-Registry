import "dotenv/config";
import { defineConfig, overrideTask } from "hardhat/config";
import hardhatToolbox from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import HardhatDeploy from "hardhat-deploy";
import generateTsAbis from "./scripts/generateTsAbis.js";

export const etherscanApiKey = process.env.ETHERSCAN_API_KEY ?? "";

const generateFrontendAbi = overrideTask("deploy")
  .setInlineAction(async (args, _hre, runSuper) => {
    await runSuper(args);
    await generateTsAbis();
  })
  .build();

export default defineConfig({
  plugins: [hardhatToolbox, HardhatDeploy],
  solidity: { compilers: [{ version: "0.8.30", settings: { optimizer: { enabled: true, runs: 200 } } }] },
  generateTypedArtifacts: { destinations: [{ folder: "./generated", mode: "typescript" }] },
  verify: { etherscan: { apiKey: etherscanApiKey } },
  networks: {
    default: { type: "http", url: "http://127.0.0.1:8545" },
    hardhat: { type: "edr-simulated" },
  },
  tasks: [generateFrontendAbi],
});
