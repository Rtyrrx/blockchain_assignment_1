const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Access Control Vulnerability - Task 5B", function () {
    let VulnerableAccess, FixedAccess;
    let vulnerableAccess, fixedAccess;
    let owner, user1, user2, attacker;

    beforeEach(async function () {
        [owner, user1, user2, attacker] = await ethers.getSigners();
    });

    describe("Vulnerable Access Contract", function () {
        beforeEach(async function () {
            VulnerableAccess = await ethers.getContractFactory("VulnerableAccess");
            vulnerableAccess = await VulnerableAccess.deploy();
        });

        it("Should deploy with correct owner", async function () {
            expect(await vulnerableAccess.owner()).to.equal(owner.address);
        });

        it("Should allow ANYONE to change owner (VULNERABILITY)", async function () {
            console.log("\n=== ACCESS CONTROL VULNERABILITY DEMO ===\n");

            console.log("Original owner:", owner.address);

            await vulnerableAccess.connect(attacker).setOwner(attacker.address);

            console.log("After attack - New owner:", await vulnerableAccess.owner());

            expect(await vulnerableAccess.owner()).to.equal(attacker.address);
            expect(await vulnerableAccess.owner()).to.not.equal(owner.address);

            console.log("\n=== OWNERSHIP STOLEN BY ATTACKER ===\n");
        });

        it("Should allow ANYONE to withdraw funds (VULNERABILITY)", async function () {
            await vulnerableAccess.deposit({ value: ethers.parseEther("10") });

            const initialBalance = await ethers.provider.getBalance(attacker.address);

            await vulnerableAccess.connect(attacker).withdraw(ethers.parseEther("5"));

            const finalBalance = await ethers.provider.getBalance(attacker.address);

            expect(finalBalance).to.be.gt(initialBalance);

            console.log("\n=== UNAUTHORIZED WITHDRAWAL SUCCESSFUL ===\n");
        });

        it("Should allow ANYONE to add admins (VULNERABILITY)", async function () {
            expect(await vulnerableAccess.admins(attacker.address)).to.be.false;

            await vulnerableAccess.connect(attacker).addAdmin(attacker.address);

            expect(await vulnerableAccess.admins(attacker.address)).to.be.true;

            console.log("\n=== ATTACKER MADE THEMSELVES ADMIN ===\n");
        });

        it("Should demonstrate complete takeover", async function () {
            console.log("\n=== COMPLETE CONTRACT TAKEOVER ===\n");

            await vulnerableAccess.deposit({ value: ethers.parseEther("10") });
            console.log("Contract funded with 10 ETH");

            await vulnerableAccess.connect(attacker).setOwner(attacker.address);
            console.log("Step 1: Attacker took ownership");

            await vulnerableAccess.connect(attacker).addAdmin(attacker.address);
            console.log("Step 2: Attacker made themselves admin");

            await vulnerableAccess.connect(attacker).withdraw(ethers.parseEther("10"));
            console.log("Step 3: Attacker drained all funds");

            expect(await vulnerableAccess.owner()).to.equal(attacker.address);
            expect(await vulnerableAccess.getBalance()).to.equal(0);

            console.log("\n=== COMPLETE TAKEOVER SUCCESSFUL ===\n");
        });
    });

    describe("Fixed Access Contract", function () {
        beforeEach(async function () {
            FixedAccess = await ethers.getContractFactory("FixedAccess");
            fixedAccess = await FixedAccess.deploy();
        });

        it("Should deploy with correct owner and roles", async function () {
            expect(await fixedAccess.owner()).to.equal(owner.address);

            const ADMIN_ROLE = await fixedAccess.ADMIN_ROLE();
            const WITHDRAWER_ROLE = await fixedAccess.WITHDRAWER_ROLE();

            expect(await fixedAccess.hasRole(ADMIN_ROLE, owner.address)).to.be.true;
            expect(await fixedAccess.hasRole(WITHDRAWER_ROLE, owner.address)).to.be.true;
        });

        it("Should PREVENT unauthorized ownership transfer", async function () {
            console.log("\n=== TESTING FIXED ACCESS CONTROL ===\n");

            console.log("Attempting to transfer ownership from non-owner...");

            await expect(
                fixedAccess.connect(attacker).transferOwnership(attacker.address)
            ).to.be.reverted;

            expect(await fixedAccess.owner()).to.equal(owner.address);

            console.log("Ownership transfer BLOCKED - Owner remains:", owner.address);
            console.log("\n=== ACCESS CONTROL WORKING ===\n");
        });

        it("Should PREVENT unauthorized withdrawals", async function () {
            await fixedAccess.deposit({ value: ethers.parseEther("10") });

            await expect(
                fixedAccess.connect(attacker).withdraw(ethers.parseEther("1"))
            ).to.be.reverted;

            expect(await fixedAccess.getBalance()).to.equal(ethers.parseEther("10"));

            console.log("\n=== UNAUTHORIZED WITHDRAWAL BLOCKED ===\n");
        });

        it("Should PREVENT unauthorized admin addition", async function () {
            await expect(
                fixedAccess.connect(attacker).addAdmin(attacker.address)
            ).to.be.reverted;

            const ADMIN_ROLE = await fixedAccess.ADMIN_ROLE();
            expect(await fixedAccess.hasRole(ADMIN_ROLE, attacker.address)).to.be.false;
        });

        it("Should allow authorized users to perform actions", async function () {
            await fixedAccess.deposit({ value: ethers.parseEther("10") });

            await fixedAccess.connect(owner).withdraw(ethers.parseEther("5"));
            expect(await fixedAccess.getBalance()).to.equal(ethers.parseEther("5"));

            await fixedAccess.connect(owner).addWithdrawer(user1.address);

            await fixedAccess.connect(user1).withdraw(ethers.parseEther("2"));
            expect(await fixedAccess.getBalance()).to.equal(ethers.parseEther("3"));
        });

        it("Should allow proper role management", async function () {
            await fixedAccess.connect(owner).addAdmin(user1.address);
            const ADMIN_ROLE = await fixedAccess.ADMIN_ROLE();
            expect(await fixedAccess.hasRole(ADMIN_ROLE, user1.address)).to.be.true;

            await fixedAccess.connect(user1).addWithdrawer(user2.address);
            const WITHDRAWER_ROLE = await fixedAccess.WITHDRAWER_ROLE();
            expect(await fixedAccess.hasRole(WITHDRAWER_ROLE, user2.address)).to.be.true;
        });
    });

    describe("Comparison Summary", function () {
        it("Should demonstrate vulnerability vs protection", async function () {
            console.log("\n========================================");
            console.log("   ACCESS CONTROL VULNERABILITY SUMMARY ");
            console.log("========================================\n");

            console.log("VULNERABILITY (VulnerableAccess.sol):");
            console.log("- setOwner() has no access modifier - anyone can call");
            console.log("- withdraw() has no access modifier - anyone can drain funds");
            console.log("- addAdmin() has no access modifier - anyone can become admin\n");

            console.log("FIX (FixedAccess.sol):");
            console.log("1. OpenZeppelin Ownable for ownership management");
            console.log("2. OpenZeppelin AccessControl for role-based permissions");
            console.log("3. ADMIN_ROLE controls administrative functions");
            console.log("4. WITHDRAWER_ROLE controls fund withdrawal");
            console.log("5. Only authorized addresses can perform privileged operations\n");

            console.log("========================================\n");
        });
    });
});
