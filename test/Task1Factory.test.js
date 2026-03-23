const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Factory Pattern - Task 1", function () {
    let Factory, factory;
    let owner, user1, user2;

    beforeEach(async function () {
        [owner, user1, user2] = await ethers.getSigners();
        Factory = await ethers.getContractFactory("Factory");
        factory = await Factory.deploy();
    });

    describe("Deployment", function () {
        it("Should deploy factory successfully", async function () {
            expect(await factory.getDeployedContractsCount()).to.equal(0);
        });
    });

    describe("deployWithCreate", function () {
        it("Should deploy child contract with create", async function () {
            const tx = await factory.deployWithCreate("Contract1");
            const receipt = await tx.wait();

            expect(await factory.getDeployedContractsCount()).to.equal(1);

            const deployedAddresses = await factory.getDeployedContracts();
            expect(deployedAddresses.length).to.equal(1);

            const childAddress = deployedAddresses[0];
            expect(await factory.isDeployed(childAddress)).to.be.true;
        });

        it("Should track owner contracts", async function () {
            await factory.connect(user1).deployWithCreate("User1Contract");
            await factory.connect(user2).deployWithCreate("User2Contract");

            const user1Contracts = await factory.getOwnerContracts(user1.address);
            const user2Contracts = await factory.getOwnerContracts(user2.address);

            expect(user1Contracts.length).to.equal(1);
            expect(user2Contracts.length).to.equal(1);
        });

        it("Should emit ContractDeployedCreate event", async function () {
            await expect(factory.deployWithCreate("TestContract"))
                .to.emit(factory, "ContractDeployedCreate");
        });
    });

    describe("deployWithCreate2", function () {
        it("Should deploy child contract with create2", async function () {
            const salt = ethers.id("salt1");
            const tx = await factory.deployWithCreate2("Contract2", salt);
            await tx.wait();

            expect(await factory.getDeployedContractsCount()).to.equal(1);
        });

        it("Should predict create2 address correctly", async function () {
            const salt = ethers.id("predictableSalt");
            const predictedAddress = await factory.predictCreate2Address("PredictedContract", salt);

            const tx = await factory.deployWithCreate2("PredictedContract", salt);
            const receipt = await tx.wait();

            const deployedAddresses = await factory.getDeployedContracts();
            const actualAddress = deployedAddresses[0];

            expect(predictedAddress).to.equal(actualAddress);
        });

        it("Should emit ContractDeployedCreate2 event", async function () {
            const salt = ethers.id("salt2");
            await expect(factory.deployWithCreate2("TestContract2", salt))
                .to.emit(factory, "ContractDeployedCreate2");
        });
    });

    describe("Gas Comparison", function () {
        it("Should measure gas for create vs create2", async function () {
            const tx1 = await factory.deployWithCreate("CreateContract");
            const receipt1 = await tx1.wait();
            console.log("CREATE gas used:", receipt1.gasUsed.toString());

            const salt = ethers.id("gasSalt");
            const tx2 = await factory.deployWithCreate2("Create2Contract", salt);
            const receipt2 = await tx2.wait();
            console.log("CREATE2 gas used:", receipt2.gasUsed.toString());
        });
    });

    describe("Child Contract Interaction", function () {
        it("Should create functional child contract", async function () {
            await factory.deployWithCreate("FunctionalChild");
            const deployedAddresses = await factory.getDeployedContracts();
            const childAddress = deployedAddresses[0];

            const ChildContract = await ethers.getContractFactory("ChildContract");
            const child = ChildContract.attach(childAddress);

            const [childOwner, name, balance] = await child.getInfo();
            expect(childOwner).to.equal(owner.address);
            expect(name).to.equal("FunctionalChild");
            expect(balance).to.equal(0);
        });

        it("Should allow deposits to child contract", async function () {
            await factory.deployWithCreate("DepositChild");
            const deployedAddresses = await factory.getDeployedContracts();
            const childAddress = deployedAddresses[0];

            const ChildContract = await ethers.getContractFactory("ChildContract");
            const child = ChildContract.attach(childAddress);

            await child.deposit({ value: ethers.parseEther("1") });
            expect(await child.balance()).to.equal(ethers.parseEther("1"));
        });
    });

    describe("Multiple Deployments", function () {
        it("Should handle multiple deployments", async function () {
            await factory.deployWithCreate("Child1");
            await factory.deployWithCreate("Child2");
            const salt = ethers.id("salt3");
            await factory.deployWithCreate2("Child3", salt);

            expect(await factory.getDeployedContractsCount()).to.equal(3);
            const allContracts = await factory.getDeployedContracts();
            expect(allContracts.length).to.equal(3);
        });
    });
});
