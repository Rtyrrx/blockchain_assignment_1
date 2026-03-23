const { ethers } = require("hardhat");

async function main() {
    console.log("\n========================================");
    console.log("   TASK 1: FACTORY PATTERN DEPLOYMENT   ");
    console.log("========================================\n");

    const [deployer] = await ethers.getSigners();
    console.log("Deploying with account:", deployer.address);
    console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH\n");

    const Factory = await ethers.getContractFactory("Factory");
    const factory = await Factory.deploy();
    await factory.waitForDeployment();
    const factoryAddress = await factory.getAddress();
    console.log("Factory deployed to:", factoryAddress);

    console.log("\n--- Deploying Child Contracts ---\n");

    console.log("1. Deploying with CREATE...");
    const tx1 = await factory.deployWithCreate("ChildCreate1");
    const receipt1 = await tx1.wait();
    console.log("   Transaction hash:", receipt1.hash);
    console.log("   Gas used:", receipt1.gasUsed.toString());

    const tx2 = await factory.deployWithCreate("ChildCreate2");
    const receipt2 = await tx2.wait();
    console.log("   Second CREATE gas used:", receipt2.gasUsed.toString());

    console.log("\n2. Deploying with CREATE2...");
    const salt1 = ethers.id("salt1");
    const tx3 = await factory.deployWithCreate2("ChildCreate2_1", salt1);
    const receipt3 = await tx3.wait();
    console.log("   Transaction hash:", receipt3.hash);
    console.log("   Gas used:", receipt3.gasUsed.toString());

    const salt2 = ethers.id("salt2");
    const tx4 = await factory.deployWithCreate2("ChildCreate2_2", salt2);
    const receipt4 = await tx4.wait();
    console.log("   Second CREATE2 gas used:", receipt4.gasUsed.toString());

    console.log("\n--- Gas Comparison ---");
    console.log("CREATE average gas:", ((receipt1.gasUsed + receipt2.gasUsed) / 2n).toString());
    console.log("CREATE2 average gas:", ((receipt3.gasUsed + receipt4.gasUsed) / 2n).toString());

    console.log("\n--- Deployed Contracts ---");
    const deployedContracts = await factory.getDeployedContracts();
    console.log("Total deployed:", deployedContracts.length);
    deployedContracts.forEach((addr, i) => {
        console.log(`  ${i + 1}. ${addr}`);
    });

    console.log("\n--- Testing CREATE2 Address Prediction ---");
    const predictSalt = ethers.id("predictTest");
    const predictedAddress = await factory.predictCreate2Address("PredictedChild", predictSalt);
    console.log("Predicted address:", predictedAddress);

    const tx5 = await factory.deployWithCreate2("PredictedChild", predictSalt);
    await tx5.wait();
    const newContracts = await factory.getDeployedContracts();
    const actualAddress = newContracts[newContracts.length - 1];
    console.log("Actual address:   ", actualAddress);
    console.log("Prediction correct:", predictedAddress === actualAddress);

    console.log("\n--- Interacting with Child Contract ---");
    const ChildContract = await ethers.getContractFactory("ChildContract");
    const child = ChildContract.attach(deployedContracts[0]);
    const [childOwner, name, balance] = await child.getInfo();
    console.log("Child owner:", childOwner);
    console.log("Child name:", name);
    console.log("Child balance:", balance.toString());

    console.log("\n========================================");
    console.log("   DEPLOYMENT COMPLETE                  ");
    console.log("========================================\n");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
