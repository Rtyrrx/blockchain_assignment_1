// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts-upgradeable/proxy/utils/Initializable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/OwnableUpgradeable.sol";

contract LogicV1 is Initializable, UUPSUpgradeable, OwnableUpgradeable {
    uint256 public counter;

    event CounterIncremented(uint256 newValue);

    function initialize() public initializer {
        __Ownable_init(msg.sender);
        __UUPSUpgradeable_init();
        counter = 0;
    }

    function increment() external {
        counter += 1;
        emit CounterIncremented(counter);
    }

    function get() external view returns (uint256) {
        return counter;
    }

    function version() external pure returns (string memory) {
        return "V1";
    }

    function _authorizeUpgrade(
        address newImplementation
    ) internal override onlyOwner {}
}
