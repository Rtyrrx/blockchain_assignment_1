// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract VulnerableAccess {
    address public owner;
    uint256 public treasuryBalance;
    mapping(address => bool) public admins;

    event OwnerChanged(address indexed oldOwner, address indexed newOwner);
    event FundsWithdrawn(address indexed to, uint256 amount);
    event AdminAdded(address indexed admin);

    constructor() {
        owner = msg.sender;
        treasuryBalance = 0;
    }

    function deposit() external payable {
        treasuryBalance += msg.value;
    }

    function setOwner(address _newOwner) external {
        address oldOwner = owner;
        owner = _newOwner;
        emit OwnerChanged(oldOwner, _newOwner);
    }

    function withdraw(uint256 amount) external {
        require(amount <= treasuryBalance, "Insufficient funds");
        treasuryBalance -= amount;
        payable(msg.sender).transfer(amount);
        emit FundsWithdrawn(msg.sender, amount);
    }

    function addAdmin(address _admin) external {
        admins[_admin] = true;
        emit AdminAdded(_admin);
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
