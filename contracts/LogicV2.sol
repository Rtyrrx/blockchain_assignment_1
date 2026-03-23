// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

contract LogicV2 is Initializable, UUPSUpgradeable, OwnableUpgradeable {
    uint256 public counter;

    event CounterIncremented(uint256 newValue);
    event CounterDecremented(uint256 newValue);
    event CounterReset(uint256 oldValue);

    function initialize() public initializer {
        __Ownable_init(msg.sender);
        __UUPSUpgradeable_init();
        counter = 0;
    }

    function increment() external {
        counter += 1;
        emit CounterIncremented(counter);
    }

    function decrement() external {
        require(counter > 0, "Counter cannot go below zero");
        counter -= 1;
        emit CounterDecremented(counter);
    }

    function reset() external onlyOwner {
        uint256 oldValue = counter;
        counter = 0;
        emit CounterReset(oldValue);
    }

    function get() external view returns (uint256) {
        return counter;
    }

    function version() external pure returns (string memory) {
        return "V2";
    }

    function _authorizeUpgrade(
        address newImplementation
    ) internal override onlyOwner {}
}
