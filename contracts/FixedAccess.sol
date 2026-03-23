// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

contract FixedAccess is Ownable, AccessControl {
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant WITHDRAWER_ROLE = keccak256("WITHDRAWER_ROLE");

    uint256 public treasuryBalance;

    event FundsWithdrawn(address indexed to, uint256 amount);
    event FundsDeposited(address indexed from, uint256 amount);

    constructor() Ownable(msg.sender) {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
        _grantRole(WITHDRAWER_ROLE, msg.sender);
    }

    function deposit() external payable {
        treasuryBalance += msg.value;
        emit FundsDeposited(msg.sender, msg.value);
    }

    function transferOwnership(address newOwner) public override onlyOwner {
        super.transferOwnership(newOwner);
    }

    function withdraw(uint256 amount) external onlyRole(WITHDRAWER_ROLE) {
        require(amount <= treasuryBalance, "Insufficient funds");
        treasuryBalance -= amount;
        payable(msg.sender).transfer(amount);
        emit FundsWithdrawn(msg.sender, amount);
    }

    function addAdmin(address _admin) external onlyRole(ADMIN_ROLE) {
        _grantRole(ADMIN_ROLE, _admin);
    }

    function addWithdrawer(address _withdrawer) external onlyRole(ADMIN_ROLE) {
        _grantRole(WITHDRAWER_ROLE, _withdrawer);
    }

    function removeAdmin(address _admin) external onlyRole(DEFAULT_ADMIN_ROLE) {
        _revokeRole(ADMIN_ROLE, _admin);
    }

    function removeWithdrawer(
        address _withdrawer
    ) external onlyRole(ADMIN_ROLE) {
        _revokeRole(WITHDRAWER_ROLE, _withdrawer);
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
