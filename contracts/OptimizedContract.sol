// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract OptimizedContract {
    address public admin;
    uint8 public smallNumber;
    uint8 public anotherSmall;
    bool public isActive;
    uint128 public mediumNumber;
    uint256 public bigNumber;

    uint256 public constant MAX_VALUE = 1000;

    uint256 public immutable deployTime;

    uint256[] public values;
    mapping(address => uint256) public balances;

    event ValueAdded(address indexed user, uint256 value, string reason);

    constructor() {
        admin = msg.sender;
        deployTime = block.timestamp;
        isActive = true;
    }

    function addValue(string calldata reason) external payable {
        require(msg.value > 0, "Must send value");
        require(msg.value <= MAX_VALUE, "Exceeds max");
        require(isActive, "Not active");

        balances[msg.sender] = balances[msg.sender] + msg.value;
        values.push(msg.value);

        emit ValueAdded(msg.sender, msg.value, reason);
    }

    function sumValues() external view returns (uint256) {
        uint256 len = values.length;
        uint256 total = 0;

        unchecked {
            for (uint256 i = 0; i < len; ++i) {
                total += values[i];
            }
        }
        return total;
    }

    function processArray(
        uint256[] calldata data
    ) external pure returns (uint256) {
        uint256 sum = 0;
        uint256 len = data.length;

        unchecked {
            for (uint256 i = 0; i < len; ++i) {
                sum += data[i];
            }
        }
        return sum;
    }

    function checkConditions(
        uint256 a,
        uint256 b,
        uint256 c
    ) external pure returns (bool) {
        return c > 300 && b > 200 && a > 100;
    }

    function incrementCounters(uint256 count) external {
        uint256 cached = bigNumber;

        unchecked {
            for (uint256 i = 0; i < count; ++i) {
                ++cached;
            }
        }
        bigNumber = cached;
    }

    function isPowerOfTwo(uint256 x) external pure returns (bool) {
        return x != 0 && (x & (x - 1)) == 0;
    }

    function getInfo() external view returns (address, uint256, bool, uint256) {
        return (admin, deployTime, isActive, bigNumber);
    }
}
