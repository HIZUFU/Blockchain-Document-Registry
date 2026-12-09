import { artifacts, deployScript } from "../rocketh/deploy.js";

export default deployScript(async env => {
  const { deployer } = env.namedAccounts;
  await env.deploy("DocumentRegistry", { account: deployer, artifact: artifacts.DocumentRegistry, args: [] });
}, { tags: ["DocumentRegistry"] });
