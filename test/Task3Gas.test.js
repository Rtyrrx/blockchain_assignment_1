const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Gas Optimization - Task 3", function () {
    let UnoptimizedContract, OptimizedContract;
    let unoptimized, optimized;
    let owner;

    beforeEach(async function () {
        [owner] = await ethers.getSigners();

        UnoptimizedContract = await ethers.getContractFactory("UnoptimizedContract");
        OptimizedContract = await ethers.getContractFactory("OptimizedContract");

        unoptimized = await UnoptimizedContract.deploy();
        optimized = await OptimizedContract.deploy();
    });

    describe("Deployment Gas Comparison", function () {
        it("Should compare deployment gas", async function () {
            const unoptimizedFactory = await ethers.getContractFactory("UnoptimizedContract");
            const optimizedFactory = await ethers.getContractFactory("OptimizedContract");

            const tx1 = await unoptimizedFactory.deploy();
            const receipt1 = await tx1.deploymentTransaction().wait();

            const tx2 = await optimizedFactory.deploy();
            const receipt2 = await tx2.deploymentTransaction().wait();

            console.log("\n=== Deployment Gas Comparison ===");
            console.log("Unoptimized deployment gas:", receipt1.gasUsed.toString());
            console.log("Optimized deployment gas:", receipt2.gasUsed.toString());
            console.log("Gas saved:", (receipt1.gasUsed - receipt2.gasUsed).toString());
        });
    });

    describe("addValue Function Comparison", function () {
        it("Should compare addValue gas", async function () {
            const tx1 = await unoptimized.addValue("test reason", { value: 100 });
            const receipt1 = await tx1.wait();

            const tx2 = await optimized.addValue("test reason", { value: 100 });
            const receipt2 = await tx2.wait();

            console.log("\n=== addValue Gas Comparison ===");
            console.log("Unoptimized gas:", receipt1.gasUsed.toString());
            console.log("Optimized gas:", receipt2.gasUsed.toString());
            console.log("Gas saved:", (receipt1.gasUsed - receipt2.gasUsed).toString());
        });
    });

    describe("sumValues Function Comparison", function () {
        beforeEach(async function () {
            for (let i = 0; i < 10; i++) {
                await unoptimized.addValue("value " + i, { value: 100 });
                await optimized.addValue("value " + i, { value: 100 });
            }
        });

        it("Should compare sumValues gas with 10 elements", async function () {
            const gas1 = await unoptimized.sumValues.estimateGas();
            const gas2 = await optimized.sumValues.estimateGas();

            console.log("\n=== sumValues Gas Comparison (10 elements) ===");
            console.log("Unoptimized gas:", gas1.toString());
            console.log("Optimized gas:", gas2.toString());
            console.log("Gas saved:", (gas1 - gas2).toString());
        });
    });

    describe("processArray Function Comparison", function () {
        it("Should compare processArray gas", async function () {
            const testArray = Array.from({ length: 100 }, (_, i) => i + 1);

            const gas1 = await unoptimized.processArray.estimateGas(testArray);
            const gas2 = await optimized.processArray.estimateGas(testArray);

            console.log("\n=== processArray Gas Comparison (100 elements) ===");
            console.log("Unoptimized gas:", gas1.toString());
            console.log("Optimized gas:", gas2.toString());
            console.log("Gas saved:", (gas1 - gas2).toString());
        });
    });

    describe("checkConditions Function Comparison", function () {
        it("Should compare checkConditions gas", async function () {
            const gas1 = await unoptimized.checkConditions.estimateGas(50, 150, 250);
            const gas2 = await optimized.checkConditions.estimateGas(50, 150, 250);

            console.log("\n=== checkConditions Gas Comparison ===");
            console.log("Unoptimized gas:", gas1.toString());
            console.log("Optimized gas:", gas2.toString());
            console.log("Gas saved:", (gas1 - gas2).toString());
        });
    });

    describe("incrementCounters Function Comparison", function () {
        it("Should compare incrementCounters gas with 50 iterations", async function () {
            const tx1 = await unoptimized.incrementCounters(50);
            const receipt1 = await tx1.wait();

            const tx2 = await optimized.incrementCounters(50);
            const receipt2 = await tx2.wait();

            console.log("\n=== incrementCounters Gas Comparison (50 iterations) ===");
            console.log("Unoptimized gas:", receipt1.gasUsed.toString());
            console.log("Optimized gas:", receipt2.gasUsed.toString());
            console.log("Gas saved:", (receipt1.gasUsed - receipt2.gasUsed).toString());
        });
    });

    describe("isPowerOfTwo Function Comparison", function () {
        it("Should compare isPowerOfTwo gas", async function () {
            const testValue = 1024;

            const gas1 = await unoptimized.isPowerOfTwo.estimateGas(testValue);
            const gas2 = await optimized.isPowerOfTwo.estimateGas(testValue);

            console.log("\n=== isPowerOfTwo Gas Comparison ===");
            console.log("Unoptimized gas:", gas1.toString());
            console.log("Optimized gas:", gas2.toString());
            console.log("Gas saved:", (gas1 - gas2).toString());

            expect(await unoptimized.isPowerOfTwo(testValue)).to.equal(
                await optimized.isPowerOfTwo(testValue)
            );
        });

        it("Should work correctly for non-power-of-two", async function () {
            expect(await unoptimized.isPowerOfTwo(1000)).to.be.false;
            expect(await optimized.isPowerOfTwo(1000)).to.be.false;
        });
    });

    describe("Functional Equivalence", function () {
        it("Should produce same results", async function () {
            await unoptimized.addValue("test", { value: 500 });
            await optimized.addValue("test", { value: 500 });

            const result1 = await unoptimized.checkConditions(200, 300, 400);
            const result2 = await optimized.checkConditions(200, 300, 400);
            expect(result1).to.equal(result2);

            expect(await unoptimized.isPowerOfTwo(256)).to.equal(
                await optimized.isPowerOfTwo(256)
            );

            expect(await unoptimized.isPowerOfTwo(100)).to.equal(
                await optimized.isPowerOfTwo(100)
            );
        });
    });

    describe("Gas Summary", function () {
        it("Should print comprehensive gas comparison", async function () {
            console.log("\n========================================");
            console.log("   GAS OPTIMIZATION SUMMARY - TASK 3    ");
            console.log("========================================\n");

            console.log("Optimizations Applied:");
            console.log("1. Storage packing: Variables reordered to use fewer slots");
            console.log("2. Immutable: deployTime uses immutable instead of storage");
            console.log("3. Calldata: Parameters use calldata instead of memory");
            console.log("4. Short-circuiting: Conditions ordered for early exit");
            console.log("5. Unchecked arithmetic: Safe operations skip overflow checks");
            console.log("6. Caching storage: Loop reads cached in local variables");
            console.log("7. Event logging: Historical data moved from storage to events");
            console.log("\n========================================\n");
        });
    });
});
