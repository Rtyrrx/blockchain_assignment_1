// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract SolidityDemo {
    uint256 private storedValue;
    address private storedAddress;

    event ValueStored(uint256 value);
    event AddressStored(address addr);

    // Pure Solidity: Read msg.sender
    function getSenderSolidity() external view returns (address) {
        return msg.sender;
    }

    // Pure Solidity: Power of 2 check
    function isPowerOfTwoSolidity(uint256 x) external pure returns (bool) {
        if (x == 0) return false;
        return (x & (x - 1)) == 0;
    }

    // Pure Solidity: Set value
    function setValueSolidity(uint256 _value) external {
        storedValue = _value;
        emit ValueStored(_value);
    }

    // Pure Solidity: Get value
    function getValueSolidity() external view returns (uint256) {
        return storedValue;
    }

    // Pure Solidity: Multiplication
    function multiplySolidity(
        uint256 a,
        uint256 b
    ) external pure returns (uint256) {
        return a * b;
    }

    // Pure Solidity: Get caller's balance
    function getCallerBalanceSolidity() external view returns (uint256) {
        return msg.sender.balance;
    }

    // Pure Solidity: Set address
    function setAddressSolidity(address _addr) external {
        storedAddress = _addr;
        emit AddressStored(_addr);
    }

    // Pure Solidity: Get address
    function getAddressSolidity() external view returns (address) {
        return storedAddress;
    }

    // Pure Solidity: Division by power of 2
    function divideByPowerOfTwoSolidity(
        uint256 x,
        uint256 power
    ) external pure returns (uint256) {
        return x / (2 ** power);
    }

    // Pure Solidity: Compute hash
    function hashSolidity(
        uint256 a,
        uint256 b
    ) external pure returns (bytes32) {
        return keccak256(abi.encodePacked(a, b));
    }
}
