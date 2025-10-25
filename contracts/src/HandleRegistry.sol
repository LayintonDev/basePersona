// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { Strings } from "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title HandleRegistry
 * @notice Manages unique handle claiming and resolution for BasePersona
 * @dev Similar to ENS but simpler - one handle per address
 */
contract HandleRegistry is Ownable {
    using Strings for string;

    // State variables
    mapping(string => address) private handleToAddress;
    mapping(address => string) private addressToHandle;
    mapping(address => string) private addressToMetadata;

    // Events
    event HandleClaimed(address indexed owner, string handle, string metadataCID);
    event MetadataUpdated(address indexed owner, string metadataCID);

    // Errors
    error HandleAlreadyTaken();
    error HandleInvalid();
    error HandleTooShort();
    error HandleTooLong();
    error NoHandleClaimed();
    error NotHandleOwner();

    constructor() Ownable(msg.sender) { }

    /**
     * @notice Claim a unique handle
     * @param handle The handle to claim (3-20 characters, alphanumeric and hyphens only)
     * @param metadataCID IPFS CID for profile metadata
     */
    function claimHandle(string calldata handle, string calldata metadataCID) external {
        // Validate handle
        _validateHandle(handle);

        // Convert to lowercase for case-insensitive uniqueness
        string memory lowerHandle = _toLower(handle);

        // Check if handle is available
        if (handleToAddress[lowerHandle] != address(0)) {
            revert HandleAlreadyTaken();
        }

        // Check if user already has a handle
        if (bytes(addressToHandle[msg.sender]).length > 0) {
            // User already has a handle, need to release it first
            string memory oldHandle = addressToHandle[msg.sender];
            delete handleToAddress[_toLower(oldHandle)];
        }

        // Claim handle
        handleToAddress[lowerHandle] = msg.sender;
        addressToHandle[msg.sender] = handle; // Store original case
        addressToMetadata[msg.sender] = metadataCID;

        emit HandleClaimed(msg.sender, handle, metadataCID);
    }

    /**
     * @notice Resolve a handle to its owner address
     * @param handle The handle to resolve
     * @return The address that owns the handle
     */
    function resolveHandle(string calldata handle) external view returns (address) {
        string memory lowerHandle = _toLower(handle);
        return handleToAddress[lowerHandle];
    }

    /**
     * @notice Get the handle for a given address
     * @param user The address to look up
     * @return The handle owned by the address (original case)
     */
    function ownerHandle(address user) external view returns (string memory) {
        return addressToHandle[user];
    }

    /**
     * @notice Update metadata CID for caller's profile
     * @param metadataCID New IPFS CID for profile metadata
     */
    function updateMetadata(string calldata metadataCID) external {
        if (bytes(addressToHandle[msg.sender]).length == 0) {
            revert NoHandleClaimed();
        }

        addressToMetadata[msg.sender] = metadataCID;
        emit MetadataUpdated(msg.sender, metadataCID);
    }

    /**
     * @notice Get metadata CID for a given address
     * @param user The address to look up
     * @return The IPFS CID for the user's metadata
     */
    function getMetadata(address user) external view returns (string memory) {
        return addressToMetadata[user];
    }

    /**
     * @notice Check if a handle is available
     * @param handle The handle to check
     * @return True if available, false otherwise
     */
    function isHandleAvailable(string calldata handle) external view returns (bool) {
        string memory lowerHandle = _toLower(handle);
        return handleToAddress[lowerHandle] == address(0);
    }

    /**
     * @dev Validate handle format and length
     */
    function _validateHandle(string calldata handle) private pure {
        bytes memory handleBytes = bytes(handle);
        uint256 length = handleBytes.length;

        // Check length
        if (length < 3) revert HandleTooShort();
        if (length > 20) revert HandleTooLong();

        // Check characters (alphanumeric and hyphen only)
        for (uint256 i = 0; i < length; i++) {
            bytes1 char = handleBytes[i];
            bool isValid = (char >= 0x30 && char <= 0x39) // 0-9
                || (char >= 0x41 && char <= 0x5A) // A-Z
                || (char >= 0x61 && char <= 0x7A) // a-z
                || (char == 0x2D); // hyphen

            if (!isValid) {
                revert HandleInvalid();
            }
        }
    }

    /**
     * @dev Convert string to lowercase for case-insensitive comparison
     */
    function _toLower(string memory str) private pure returns (string memory) {
        bytes memory strBytes = bytes(str);
        bytes memory lowerBytes = new bytes(strBytes.length);

        for (uint256 i = 0; i < strBytes.length; i++) {
            bytes1 char = strBytes[i];
            // Convert A-Z to a-z
            if (char >= 0x41 && char <= 0x5A) {
                lowerBytes[i] = bytes1(uint8(char) + 32);
            } else {
                lowerBytes[i] = char;
            }
        }

        return string(lowerBytes);
    }
}
