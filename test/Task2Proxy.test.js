const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("UUPS Proxy Pattern - Task 2", function () {
    let LogicV1, LogicV2;
    let proxy, proxyAddress;
    let owner, user1;

    beforeEach(async function () {
        [owner, user1] = await ethers.getSigners();
        LogicV1 = await ethers.getContractFactory("LogicV1");
        LogicV2 = await ethers.getContractFactory("LogicV2");
    });

    describe("Initial Deployment (V1)", function () {
        beforeEach(async function () {
            proxy = await upgrades.deployProxy(LogicV1, [], {
                initializer: "initialize",
                kind: "uups"
            });
            proxyAddress = await proxy.getAddress();
        });

        it("Should deploy with V1 implementation", async function () {
            expect(await proxy.version()).to.equal("V1");
        });

        it("Should initialize counter to 0", async function () {
            expect(await proxy.get()).to.equal(0);
        });

        it("Should increment counter", async function () {
            await proxy.increment();
            expect(await proxy.get()).to.equal(1);

            await proxy.increment();
            expect(await proxy.get()).to.equal(2);
        });

        it("Should emit CounterIncremented event", async function () {
            await expect(proxy.increment())
                .to.emit(proxy, "CounterIncremented")
                .withArgs(1);
        });
    });

    describe("Upgrade to V2", function () {
        beforeEach(async function () {
            proxy = await upgrades.deployProxy(LogicV1, [], {
                initializer: "initialize",
                kind: "uups"
            });
            proxyAddress = await proxy.getAddress();

            await proxy.increment();
            await proxy.increment();
            await proxy.increment();
        });

        it("Should preserve state after upgrade", async function () {
            expect(await proxy.get()).to.equal(3);

            const upgradedProxy = await upgrades.upgradeProxy(proxyAddress, LogicV2);

            expect(await upgradedProxy.get()).to.equal(3);
            expect(await upgradedProxy.version()).to.equal("V2");
        });

        it("Should have new V2 functionality after upgrade", async function () {
            const upgradedProxy = await upgrades.upgradeProxy(proxyAddress, LogicV2);

            await upgradedProxy.decrement();
            expect(await upgradedProxy.get()).to.equal(2);
        });

        it("Should allow reset in V2", async function () {
            const upgradedProxy = await upgrades.upgradeProxy(proxyAddress, LogicV2);

            await upgradedProxy.reset();
            expect(await upgradedProxy.get()).to.equal(0);
        });

        it("Should keep same proxy address after upgrade", async function () {
            const upgradedProxy = await upgrades.upgradeProxy(proxyAddress, LogicV2);
            const newAddress = await upgradedProxy.getAddress();

            expect(newAddress).to.equal(proxyAddress);
        });
    });

    describe("Access Control", function () {
        beforeEach(async function () {
            proxy = await upgrades.deployProxy(LogicV1, [], {
                initializer: "initialize",
                kind: "uups"
            });
            proxyAddress = await proxy.getAddress();
        });

        it("Should only allow owner to upgrade", async function () {
            const user1Proxy = proxy.connect(user1);

            await expect(
                upgrades.upgradeProxy(proxyAddress, LogicV2.connect(user1))
            ).to.be.reverted;
        });
    });

    describe("V2 Specific Tests", function () {
        let v2Proxy;

        beforeEach(async function () {
            proxy = await upgrades.deployProxy(LogicV1, [], {
                initializer: "initialize",
                kind: "uups"
            });
            proxyAddress = await proxy.getAddress();

            await proxy.increment();
            await proxy.increment();
            await proxy.increment();
            await proxy.increment();
            await proxy.increment();

            v2Proxy = await upgrades.upgradeProxy(proxyAddress, LogicV2);
        });

        it("Should not decrement below zero", async function () {
            await v2Proxy.reset();
            expect(await v2Proxy.get()).to.equal(0);

            await expect(v2Proxy.decrement())
                .to.be.revertedWith("Counter cannot go below zero");
        });

        it("Should emit CounterDecremented event", async function () {
            await expect(v2Proxy.decrement())
                .to.emit(v2Proxy, "CounterDecremented")
                .withArgs(4);
        });

        it("Should emit CounterReset event", async function () {
            await expect(v2Proxy.reset())
                .to.emit(v2Proxy, "CounterReset")
                .withArgs(5);
        });

        it("Should only allow owner to reset", async function () {
            await expect(v2Proxy.connect(user1).reset())
                .to.be.reverted;
        });
    });

    describe("State Preservation Demo", function () {
        it("Should demonstrate complete upgrade flow with state preservation", async function () {
            console.log("\n=== UUPS Upgrade Demonstration ===\n");

            proxy = await upgrades.deployProxy(LogicV1, [], {
                initializer: "initialize",
                kind: "uups"
            });
            proxyAddress = await proxy.getAddress();
            console.log("1. Deployed LogicV1 proxy at:", proxyAddress);

            console.log("2. Initial counter value:", (await proxy.get()).toString());
            console.log("   Version:", await proxy.version());

            await proxy.increment();
            await proxy.increment();
            await proxy.increment();
            console.log("3. After 3 increments, counter:", (await proxy.get()).toString());

            console.log("\n4. Upgrading to V2...");
            const v2Proxy = await upgrades.upgradeProxy(proxyAddress, LogicV2);
            const newAddress = await v2Proxy.getAddress();

            console.log("5. Post-upgrade proxy address:", newAddress);
            console.log("   Counter value preserved:", (await v2Proxy.get()).toString());
            console.log("   New version:", await v2Proxy.version());

            await v2Proxy.decrement();
            console.log("6. After decrement (V2 feature):", (await v2Proxy.get()).toString());

            expect(newAddress).to.equal(proxyAddress);
            expect(await v2Proxy.get()).to.equal(2);
            expect(await v2Proxy.version()).to.equal("V2");
        });
    });
});
