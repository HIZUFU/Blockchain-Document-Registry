import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

async function registryFixture() {
  const [registrar, other] = await ethers.getSigners();
  const registry = await ethers.deployContract("DocumentRegistry");
  const digest = ethers.sha256(ethers.toUtf8Bytes("Registry demonstration file"));
  return { registry, digest, registrar, other };
}

describe("DocumentRegistry", function () {
  it("writes the registrar, timestamp and record count", async function () {
    const { registry, digest, registrar } = await networkHelpers.loadFixture(registryFixture);
    const transaction = await registry.register(digest);
    const receipt = await transaction.wait();
    const block = await ethers.provider.getBlock(receipt!.blockNumber);

    expect(await registry.lookup(digest)).to.deep.equal([registrar.address, BigInt(block!.timestamp)]);
    expect(await registry.recordCount()).to.equal(1n);
  });

  it("emits the digest, registrar and block timestamp", async function () {
    const { registry, digest, registrar } = await networkHelpers.loadFixture(registryFixture);
    const transaction = await registry.register(digest);
    const receipt = await transaction.wait();
    const block = await ethers.provider.getBlock(receipt!.blockNumber);
    await expect(transaction).to.emit(registry, "DocumentRegistered")
      .withArgs(digest, registrar.address, BigInt(block!.timestamp));
  });

  it("rejects empty and duplicate digests without changing the saved record", async function () {
    const { registry, digest, registrar, other } = await networkHelpers.loadFixture(registryFixture);
    await expect(registry.register(ethers.ZeroHash)).to.be.revertedWith("Empty digest");
    await registry.register(digest);
    const before = await registry.lookup(digest);
    const otherSigner = registry.connect(other) as typeof registry;
    await expect(otherSigner.register(digest)).to.be.revertedWith("Digest already registered");
    expect(await registry.lookup(digest)).to.deep.equal(before);
    expect(before[0]).to.equal(registrar.address);
    expect(await registry.recordCount()).to.equal(1n);
  });

  it("returns an empty result for an unregistered hash", async function () {
    const { registry, digest } = await networkHelpers.loadFixture(registryFixture);
    expect(await registry.lookup(digest)).to.deep.equal([ethers.ZeroAddress, 0n]);
    expect(await registry.recordCount()).to.equal(0n);
  });
});
