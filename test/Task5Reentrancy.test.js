const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Reentrancy Attack - Task 5A", function () {
    let VulnerableVault, FixedVault, Attacker;
    let vulnerableVault, fixedVault, attacker;
    let owner, user1, user2, attackerOwner;

    beforeEach(async function () {
        [owner, user1, user2, attackerOwner] = await ethers.getSigners();
    });

    describe("Vulnerable Vault Exploitation", function () {
        beforeEach(async function () {
            VulnerableVault = await ethers.getContractFactory("VulnerableVault");
            vulnerableVault = await VulnerableVault.deploy();

            Attacker = await ethers.getContractFactory("Attacker");
            attacker = await Attacker.connect(attackerOwner).deploy(
                await vulnerableVault.getAddress()
            );
        });

        it("Should allow normal deposits and withdrawals", async function () {
            await vulnerableVault.connect(user1).deposit({ value: ethers.parseEther("5") });
            expect(await vulnerableVault.balances(user1.address)).to.equal(
                ethers.parseEther("5")
            );

            await vulnerableVault.connect(user1).withdraw();
            expect(await vulnerableVault.balances(user1.address)).to.equal(0);
        });

        it("Should be vulnerable to reentrancy attack", async function () {
            console.log("\n=== REENTRANCY ATTACK DEMONSTRATION ===\n");

            await vulnerableVault.connect(user1).deposit({ value: ethers.parseEther("10") });
            await vulnerableVault.connect(user2).deposit({ value: ethers.parseEther("10") });

            const initialVaultBalance = await vulnerableVault.getBalance();
            console.log("Initial vault balance:", ethers.formatEther(initialVaultBalance), "ETH");

            const attackerInitialBalance = await attacker.getBalance();
            console.log("Attacker initial balance:", ethers.formatEther(attackerInitialBalance), "ETH");

            console.log("\nExecuting reentrancy attack...");
            await attacker.connect(attackerOwner).attack({ value: ethers.parseEther("1") });

            const finalVaultBalance = await vulnerableVault.getBalance();
            const attackerFinalBalance = await attacker.getBalance();

            console.log("\nAfter attack:");
            console.log("Vault balance:", ethers.formatEther(finalVaultBalance), "ETH");
            console.log("Attacker balance:", ethers.formatEther(attackerFinalBalance), "ETH");
            console.log("Attacker stole:", ethers.formatEther(attackerFinalBalance - attackerInitialBalance), "ETH");

            expect(attackerFinalBalance).to.be.gt(ethers.parseEther("1"));

            console.log("\n=== ATTACK SUCCESSFUL - FUNDS DRAINED ===\n");
        });

        it("Should drain vault completely", async function () {
            await vulnerableVault.connect(user1).deposit({ value: ethers.parseEther("5") });

            await attacker.connect(attackerOwner).attack({ value: ethers.parseEther("1") });

            expect(await vulnerableVault.getBalance()).to.equal(0);
        });
    });

    describe("Fixed Vault Protection", function () {
        beforeEach(async function () {
            FixedVault = await ethers.getContractFactory("FixedVault");
            fixedVault = await FixedVault.deploy();

            Attacker = await ethers.getContractFactory("Attacker");
            attacker = await Attacker.connect(attackerOwner).deploy(
                await fixedVault.getAddress()
            );
        });

        it("Should allow normal deposits and withdrawals", async function () {
            await fixedVault.connect(user1).deposit({ value: ethers.parseEther("5") });
            expect(await fixedVault.balances(user1.address)).to.equal(
                ethers.parseEther("5")
            );

            await fixedVault.connect(user1).withdraw();
            expect(await fixedVault.balances(user1.address)).to.equal(0);
        });

        it("Should prevent reentrancy attack", async function () {
            console.log("\n=== TESTING FIXED VAULT AGAINST REENTRANCY ===\n");

            await fixedVault.connect(user1).deposit({ value: ethers.parseEther("10") });

            const initialVaultBalance = await fixedVault.getBalance();
            console.log("Initial vault balance:", ethers.formatEther(initialVaultBalance), "ETH");

            console.log("\nAttempting reentrancy attack on fixed vault...");

            await expect(
                attacker.connect(attackerOwner).attack({ value: ethers.parseEther("1") })
            ).to.be.reverted;

            const finalVaultBalance = await fixedVault.getBalance();
            console.log("Final vault balance:", ethers.formatEther(finalVaultBalance), "ETH");

            expect(finalVaultBalance).to.equal(initialVaultBalance);

            console.log("\n=== ATTACK PREVENTED - VAULT PROTECTED ===\n");
        });

        it("Should protect all user funds", async function () {
            await fixedVault.connect(user1).deposit({ value: ethers.parseEther("5") });
            await fixedVault.connect(user2).deposit({ value: ethers.parseEther("5") });

            await expect(
                attacker.connect(attackerOwner).attack({ value: ethers.parseEther("1") })
            ).to.be.reverted;

            expect(await fixedVault.balances(user1.address)).to.equal(
                ethers.parseEther("5")
            );
            expect(await fixedVault.balances(user2.address)).to.equal(
                ethers.parseEther("5")
            );
        });
    });

    describe("Comparison Summary", function () {
        it("Should demonstrate vulnerability vs protection", async function () {
            console.log("\n========================================");
            console.log("   REENTRANCY VULNERABILITY SUMMARY     ");
            console.log("========================================\n");

            console.log("VULNERABILITY (VulnerableVault.sol):");
            console.log("- State update (balances[msg.sender] = 0) happens AFTER external call");
            console.log("- Attacker's receive() function re-enters withdraw() before balance is zeroed");
            console.log("- Each re-entry withdraws the full balance again\n");

            console.log("FIX (FixedVault.sol):");
            console.log("1. Checks-Effects-Interactions Pattern:");
            console.log("   - Check: require(balance > 0)");
            console.log("   - Effect: balances[msg.sender] = 0 BEFORE external call");
            console.log("   - Interaction: msg.sender.call{value: balance}() LAST");
            console.log("2. ReentrancyGuard modifier prevents re-entry\n");

            console.log("========================================\n");
        });
    });
});
