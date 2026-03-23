// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract AssemblyDemo {
    uint256 private storedValue;
    address private storedAddress;

    event ValueStored(uint256 value);
    event AddressStored(address addr);

    function getSenderAssembly() external view returns (address sender) {
        assembly {
            sender := caller()
        }
    }

    function isPowerOfTwoAssembly(
        uint256 x
    ) external pure returns (bool result) {
        assembly {
            let notZero := gt(x, 0)
            let check := iszero(and(x, sub(x, 1)))
            result := and(notZero, check)
        }
    }

    function setValueAssembly(uint256 _value) external {
        assembly {
            sstore(0, _value)
        }
        emit ValueStored(_value);
    }

    function getValueAssembly() external view returns (uint256 value) {
        assembly {
            value := sload(0)
        }
    }

    function multiplyAssembly(
        uint256 a,
        uint256 b
    ) external pure returns (uint256 result) {
        assembly {
            result := mul(a, b)
            if gt(a, 0) {
                if iszero(eq(div(result, a), b)) {
                    revert(0, 0)
                }
            }
        }
    }

    function getCallerBalance() external view returns (uint256 balance) {
        assembly {
            balance := balance(caller())
        }
    }

    function setAddressAssembly(address _addr) external {
        assembly {
            sstore(1, _addr)
        }
        emit AddressStored(_addr);
    }

    function getAddressAssembly() external view returns (address addr) {
        assembly {
            addr := sload(1)
        }
    }

    function divideByPowerOfTwo(
        uint256 x,
        uint256 power
    ) external pure returns (uint256 result) {
        assembly {
            result := shr(power, x)
        }
    }

    function hashAssembly(
        uint256 a,
        uint256 b
    ) external pure returns (bytes32 result) {
        assembly {
            let ptr := mload(0x40)
            mstore(ptr, a)
            mstore(add(ptr, 0x20), b)
            result := keccak256(ptr, 0x40)
        }
    }
}
