const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Inline Assembly - Task 4", function () {
    let AssemblyDemo, SolidityDemo;
    let assembly, solidity;
    let owner;

    beforeEach(async function () {
        [owner] = await ethers.getSigners();

        AssemblyDemo = await ethers.getContractFactory("AssemblyDemo");
        SolidityDemo = await ethers.getContractFactory("SolidityDemo");

        assembly = await AssemblyDemo.deploy();
        solidity = await SolidityDemo.deploy();
    });

    describe("Operation 1: Get Sender (caller())", function () {
        it("Should return same sender in both versions", async function () {
            const asmResult = await assembly.getSenderAssembly();
            const solResult = await solidity.getSenderSolidity();

            expect(asmResult).to.equal(owner.address);
            expect(solResult).to.equal(owner.address);
            expect(asmResult).to.equal(solResult);
        });

        it("Should compare gas costs", async function () {
            const gas1 = await assembly.getSenderAssembly.estimateGas();
            const gas2 = await solidity.getSenderSolidity.estimateGas();

            console.log("\n=== Get Sender Gas Comparison ===");
            console.log("Assembly (caller()) gas:", gas1.toString());
            console.log("Solidity (msg.sender) gas:", gas2.toString());
            console.log("Difference:", (gas2 - gas1).toString());
        });
    });

    describe("Operation 2: Power of Two Check (and)", function () {
        const testCases = [
            { value: 1, expected: true },
            { value: 2, expected: true },
            { value: 4, expected: true },
            { value: 8, expected: true },
            { value: 16, expected: true },
            { value: 256, expected: true },
            { value: 1024, expected: true },
            { value: 0, expected: false },
            { value: 3, expected: false },
            { value: 6, expected: false },
            { value: 100, expected: false },
            { value: 1000, expected: false }
        ];

        testCases.forEach(({ value, expected }) => {
            it(`Should correctly identify ${value} as ${expected ? "" : "not "}power of 2`, async function () {
                expect(await assembly.isPowerOfTwoAssembly(value)).to.equal(expected);
                expect(await solidity.isPowerOfTwoSolidity(value)).to.equal(expected);
            });
        });

        it("Should compare gas costs", async function () {
            const gas1 = await assembly.isPowerOfTwoAssembly.estimateGas(1024);
            const gas2 = await solidity.isPowerOfTwoSolidity.estimateGas(1024);

            console.log("\n=== Power of Two Check Gas Comparison ===");
            console.log("Assembly gas:", gas1.toString());
            console.log("Solidity gas:", gas2.toString());
            console.log("Gas saved:", (gas2 - gas1).toString());
        });
    });

    describe("Operation 3: Direct Storage Access (sload/sstore)", function () {
        it("Should store and retrieve values correctly", async function () {
            await assembly.setValueAssembly(12345);
            expect(await assembly.getValueAssembly()).to.equal(12345);

            await solidity.setValueSolidity(12345);
            expect(await solidity.getValueSolidity()).to.equal(12345);
        });

        it("Should compare sstore gas costs", async function () {
            const tx1 = await assembly.setValueAssembly(999);
            const receipt1 = await tx1.wait();

            const tx2 = await solidity.setValueSolidity(999);
            const receipt2 = await tx2.wait();

            console.log("\n=== Storage Write (sstore) Gas Comparison ===");
            console.log("Assembly gas:", receipt1.gasUsed.toString());
            console.log("Solidity gas:", receipt2.gasUsed.toString());
            console.log("Gas saved:", (receipt2.gasUsed - receipt1.gasUsed).toString());
        });

        it("Should compare sload gas costs", async function () {
            await assembly.setValueAssembly(999);
            await solidity.setValueSolidity(999);

            const gas1 = await assembly.getValueAssembly.estimateGas();
            const gas2 = await solidity.getValueSolidity.estimateGas();

            console.log("\n=== Storage Read (sload) Gas Comparison ===");
            console.log("Assembly gas:", gas1.toString());
            console.log("Solidity gas:", gas2.toString());
            console.log("Difference:", (gas2 - gas1).toString());
        });
    });

    describe("Additional Assembly Operations", function () {
        it("Should multiply correctly", async function () {
            expect(await assembly.multiplyAssembly(5, 7)).to.equal(35);
            expect(await solidity.multiplySolidity(5, 7)).to.equal(35);
        });

        it("Should get caller balance", async function () {
            const asmBalance = await assembly.getCallerBalance();
            const solBalance = await solidity.getCallerBalanceSolidity();

            expect(asmBalance).to.be.gt(0);
            expect(asmBalance).to.equal(solBalance);
        });

        it("Should store and retrieve addresses", async function () {
            await assembly.setAddressAssembly(owner.address);
            expect(await assembly.getAddressAssembly()).to.equal(owner.address);
        });

        it("Should divide by power of two correctly", async function () {
            expect(await assembly.divideByPowerOfTwo(1024, 3)).to.equal(128);
            expect(await solidity.divideByPowerOfTwoSolidity(1024, 3)).to.equal(128);
        });

        it("Should hash correctly", async function () {
            const asmHash = await assembly.hashAssembly(100, 200);
            const solHash = await solidity.hashSolidity(100, 200);

            expect(asmHash).to.equal(solHash);
        });
    });

    describe("Multiplication Gas Comparison", function () {
        it("Should compare multiplication gas", async function () {
            const gas1 = await assembly.multiplyAssembly.estimateGas(1000, 2000);
            const gas2 = await solidity.multiplySolidity.estimateGas(1000, 2000);

            console.log("\n=== Multiplication Gas Comparison ===");
            console.log("Assembly gas:", gas1.toString());
            console.log("Solidity gas:", gas2.toString());
            console.log("Difference:", (gas2 - gas1).toString());
        });
    });

    describe("Division Gas Comparison", function () {
        it("Should compare division by power of 2 gas", async function () {
            const gas1 = await assembly.divideByPowerOfTwo.estimateGas(1000000, 4);
            const gas2 = await solidity.divideByPowerOfTwoSolidity.estimateGas(1000000, 4);

            console.log("\n=== Division by Power of 2 Gas Comparison ===");
            console.log("Assembly (shr) gas:", gas1.toString());
            console.log("Solidity (/) gas:", gas2.toString());
            console.log("Gas saved:", (gas2 - gas1).toString());
        });
    });

    describe("Hash Gas Comparison", function () {
        it("Should compare hash gas", async function () {
            const gas1 = await assembly.hashAssembly.estimateGas(12345, 67890);
            const gas2 = await solidity.hashSolidity.estimateGas(12345, 67890);

            console.log("\n=== Keccak256 Hash Gas Comparison ===");
            console.log("Assembly gas:", gas1.toString());
            console.log("Solidity gas:", gas2.toString());
            console.log("Difference:", (gas2 - gas1).toString());
        });
    });

    describe("Gas Summary", function () {
        it("Should print comprehensive assembly gas comparison", async function () {
            console.log("\n========================================");
            console.log("   ASSEMBLY GAS SUMMARY - TASK 4        ");
            console.log("========================================\n");

            console.log("Assembly Operations Demonstrated:");
            console.log("1. caller() - Direct access to msg.sender");
            console.log("2. and() - Bitwise AND for power-of-2 check");
            console.log("3. sload/sstore - Direct storage slot access");
            console.log("4. mul() - Low-level multiplication");
            console.log("5. shr() - Bit shift for division");
            console.log("6. keccak256 - Direct memory hashing");
            console.log("\n========================================\n");
        });
    });
});
