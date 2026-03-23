// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract UnoptimizedContract {
    uint8 public smallNumber;
    uint256 public bigNumber;
    uint8 public anotherSmall;
    address public admin;
    uint128 public mediumNumber;
    bool public isActive;
    uint256 public constant MAX_VALUE = 1000;
    uint256 public deployTime;

    uint256[] public values;
    mapping(address => uint256) public balances;

    string[] public names;

    event ValueAdded(
        address indexed user,
        uint256 value,
        uint256 timestamp,
        string reason
    );

    constructor() {
        admin = msg.sender;
        deployTime = block.timestamp;
        isActive = true;
    }

    function addValue(string memory reason) external payable {
        require(isActive == true, "Not active");
        require(msg.value > 0, "Must send value");
        require(msg.value <= MAX_VALUE, "Exceeds max");

        balances[msg.sender] = balances[msg.sender] + msg.value;
        values.push(msg.value);
        names.push(reason);

        emit ValueAdded(msg.sender, msg.value, block.timestamp, reason);
    }

    function sumValues() external view returns (uint256) {
        uint256 total = 0;
        for (uint256 i = 0; i < values.length; i++) {
            total = total + values[i];
        }
        return total;
    }

    function processArray(
        uint256[] memory data
    ) external pure returns (uint256) {
        uint256 sum = 0;
        for (uint256 i = 0; i < data.length; i++) {
            sum = sum + data[i];
        }
        return sum;
    }

    function checkConditions(
        uint256 a,
        uint256 b,
        uint256 c
    ) external pure returns (bool) {
        if (a > 100 && b > 200 && c > 300) {
            return true;
        }
        return false;
    }

    function incrementCounters(uint256 count) external {
        for (uint256 i = 0; i < count; i++) {
            bigNumber = bigNumber + 1;
        }
    }

    function isPowerOfTwo(uint256 x) external pure returns (bool) {
        if (x == 0) return false;
        while (x % 2 == 0) {
            x = x / 2;
        }
        return x == 1;
    }

    function getInfo() external view returns (address, uint256, bool, uint256) {
        return (admin, deployTime, isActive, bigNumber);
    }
}
