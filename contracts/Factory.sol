// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./ChildContract.sol";

contract Factory {
    address[] public deployedContracts;
    mapping(address => bool) public isDeployed;
    mapping(address => address[]) public ownerContracts;

    event ContractDeployedCreate(
        address indexed contractAddress,
        address indexed owner,
        string name
    );
    event ContractDeployedCreate2(
        address indexed contractAddress,
        address indexed owner,
        string name,
        bytes32 salt
    );

    function deployWithCreate(string memory _name) external returns (address) {
        ChildContract child = new ChildContract(msg.sender, _name);
        address childAddress = address(child);

        deployedContracts.push(childAddress);
        isDeployed[childAddress] = true;
        ownerContracts[msg.sender].push(childAddress);

        emit ContractDeployedCreate(childAddress, msg.sender, _name);
        return childAddress;
    }

    function deployWithCreate2(
        string memory _name,
        bytes32 _salt
    ) external returns (address) {
        ChildContract child = new ChildContract{salt: _salt}(msg.sender, _name);
        address childAddress = address(child);

        deployedContracts.push(childAddress);
        isDeployed[childAddress] = true;
        ownerContracts[msg.sender].push(childAddress);

        emit ContractDeployedCreate2(childAddress, msg.sender, _name, _salt);
        return childAddress;
    }

    function getDeployedContracts() external view returns (address[] memory) {
        return deployedContracts;
    }

    function getDeployedContractsCount() external view returns (uint256) {
        return deployedContracts.length;
    }

    function getOwnerContracts(
        address _owner
    ) external view returns (address[] memory) {
        return ownerContracts[_owner];
    }

    function predictCreate2Address(
        string memory _name,
        bytes32 _salt
    ) external view returns (address) {
        bytes memory bytecode = abi.encodePacked(
            type(ChildContract).creationCode,
            abi.encode(msg.sender, _name)
        );
        bytes32 hash = keccak256(
            abi.encodePacked(
                bytes1(0xff),
                address(this),
                _salt,
                keccak256(bytecode)
            )
        );
        return address(uint160(uint256(hash)));
    }
}
