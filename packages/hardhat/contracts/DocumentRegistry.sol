// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract DocumentRegistry {
    struct Record {
        address registrar;
        uint64 registeredAt;
    }

    mapping(bytes32 => Record) private records;
    uint256 private count;

    event DocumentRegistered(bytes32 indexed digest, address indexed registrar, uint64 registeredAt);

    function register(bytes32 digest) external {
        require(digest != bytes32(0), "Empty digest");
        require(records[digest].registrar == address(0), "Digest already registered");

        uint64 timestamp = uint64(block.timestamp);
        records[digest] = Record(msg.sender, timestamp);
        ++count;

        emit DocumentRegistered(digest, msg.sender, timestamp);
    }

    function lookup(bytes32 digest) external view returns (address registrar, uint64 registeredAt) {
        Record memory record = records[digest];
        return (record.registrar, record.registeredAt);
    }

    function recordCount() external view returns (uint256) {
        return count;
    }
}
