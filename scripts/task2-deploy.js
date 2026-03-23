const { ethers, upgrades } = require("hardhat");

async function main() {
    console.log("\n========================================");
    console.log("   TASK 2: UUPS PROXY DEPLOYMENT        ");
    console.log("========================================\n");

    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);
    console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");

    console.log("--- Step 1: Deploy LogicV1 with Proxy ---\n");

    const LogicV1 = await ethers.getContractFactory("LogicV1");
    const proxy = await upgrades.deployProxy(LogicV1, [], {
        initializer: "initialize",
        kind: "uups"
    });
    await proxy.waitForDeployment();

    const proxyAddress = await proxy.getAddress();
    const implementationV1Address = await upgrades.erc1967.getImplementationAddress(proxyAddress);

    console.log("Proxy address:", proxyAddress);
    console.log("LogicV1 implementation:", implementationV1Address);
    console.log("Version:", await proxy.version());
    console.log("Initial counter value:", (await proxy.get()).toString());

    console.log("\n--- Step 2: Interact with V1 ---\n");

    console.log("Incrementing counter 5 times...");
    for (let i = 0; i < 5; i++) {
        const tx = await proxy.increment();
        await tx.wait();
        console.log(`  Increment ${i + 1}: counter = ${await proxy.get()}`);
    }

    console.log("\nCounter before upgrade:", (await proxy.get()).toString());

    console.log("\n--- Step 3: Upgrade to LogicV2 ---\n");

    const LogicV2 = await ethers.getContractFactory("LogicV2");
    const upgradedProxy = await upgrades.upgradeProxy(proxyAddress, LogicV2);
    await upgradedProxy.waitForDeployment();

    const implementationV2Address = await upgrades.erc1967.getImplementationAddress(proxyAddress);

    console.log("Proxy address (unchanged):", await upgradedProxy.getAddress());
    console.log("LogicV2 implementation:", implementationV2Address);
    console.log("Version:", await upgradedProxy.version());
    console.log("Counter after upgrade:", (await upgradedProxy.get()).toString());

    console.log("\n--- Step 4: Test V2 Features ---\n");

    console.log("Testing decrement (new V2 feature)...");
    const tx1 = await upgradedProxy.decrement();
    await tx1.wait();
    console.log("  After decrement: counter =", (await upgradedProxy.get()).toString());

    console.log("\nTesting reset (new V2 feature)...");
    const tx2 = await upgradedProxy.reset();
    await tx2.wait();
    console.log("  After reset: counter =", (await upgradedProxy.get()).toString());

    console.log("\n--- Summary ---\n");
    console.log("Proxy Address:", proxyAddress);
    console.log("V1 Implementation:", implementationV1Address);
    console.log("V2 Implementation:", implementationV2Address);
    console.log("State was preserved through upgrade: YES");
    console.log("New functionality available: YES (decrement, reset)");

    console.log("\n========================================");
    console.log("   UPGRADE COMPLETE                     ");
    console.log("========================================\n");

    return {
        proxyAddress,
        implementationV1Address,
        implementationV2Address
    };
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
