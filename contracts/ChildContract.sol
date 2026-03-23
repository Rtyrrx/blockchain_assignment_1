// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ChildContract {
    address public owner;
    string public name;
    uint256 public balance;

    event Deposited(address indexed from, uint256 amount);
    event Withdrawn(address indexed to, uint256 amount);

    constructor(address _owner, string memory _name) {
        owner = _owner;
        name = _name;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function deposit() external payable {
        balance += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    function withdraw(uint256 amount) external onlyOwner {
        require(amount <= balance, "Insufficient balance");
        balance -= amount;
        payable(owner).transfer(amount);
        emit Withdrawn(owner, amount);
    }

    function getInfo() external view returns (address, string memory, uint256) {
        return (owner, name, balance);
    }
}
