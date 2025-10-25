// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { AccessControl } from "@openzeppelin/contracts/access/AccessControl.sol";
import { Pausable } from "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title ReputationManager
 * @notice Manages reputation badges (non-transferable) based on onchain activity
 * @dev Uses AccessControl for minter role management
 */
contract ReputationManager is AccessControl, Pausable {
    // Roles
    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");

    // State variables
    uint256 private _nextBadgeId;

    // User address => array of badge types
    mapping(address => string[]) private _userBadges;

    // User address => badge type => has badge
    mapping(address => mapping(string => bool)) private _hasBadgeType;

    // Badge ID => badge details
    struct Badge {
        address recipient;
        string badgeType;
        uint256 timestamp;
    }

    mapping(uint256 => Badge) private _badges;

    // Events
    event BadgeMinted(
        address indexed to, string badgeType, uint256 indexed badgeId, uint256 timestamp
    );
    event MinterRoleGranted(address indexed minter);
    event MinterRoleRevoked(address indexed minter);

    // Errors
    error InvalidRecipient();
    error InvalidBadgeType();
    error BadgeAlreadyIssued();
    error EmptyBadgeType();

    // Badge type constants
    string public constant BRONZE_PERSONA = "BRONZE_PERSONA";
    string public constant SILVER_PERSONA = "SILVER_PERSONA";
    string public constant GOLD_PERSONA = "GOLD_PERSONA";
    string public constant DIAMOND_PERSONA = "DIAMOND_PERSONA";
    string public constant EARLY_ADOPTER = "EARLY_ADOPTER";
    string public constant GENEROUS_TIPPER = "GENEROUS_TIPPER";
    string public constant POPULAR_CREATOR = "POPULAR_CREATOR";

    constructor() {
        // Grant admin role to deployer
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        // Grant minter role to deployer initially
        _grantRole(MINTER_ROLE, msg.sender);
    }

    /**
     * @notice Issue a badge to a user
     * @param to The recipient address
     * @param badgeType The type of badge to issue
     * @return badgeId The ID of the newly issued badge
     */
    function issueBadge(address to, string calldata badgeType)
        external
        onlyRole(MINTER_ROLE)
        whenNotPaused
        returns (uint256)
    {
        // Validations
        if (to == address(0)) revert InvalidRecipient();
        if (bytes(badgeType).length == 0) revert EmptyBadgeType();

        // Check if user already has this badge type
        if (_hasBadgeType[to][badgeType]) {
            revert BadgeAlreadyIssued();
        }

        // Create badge
        uint256 badgeId = ++_nextBadgeId;

        _badges[badgeId] =
            Badge({ recipient: to, badgeType: badgeType, timestamp: block.timestamp });

        _userBadges[to].push(badgeType);
        _hasBadgeType[to][badgeType] = true;

        emit BadgeMinted(to, badgeType, badgeId, block.timestamp);

        return badgeId;
    }

    /**
     * @notice Batch issue badges to multiple users
     * @param recipients Array of recipient addresses
     * @param badgeType The type of badge to issue to all recipients
     */
    function issueBadgeBatch(address[] calldata recipients, string calldata badgeType)
        external
        onlyRole(MINTER_ROLE)
        whenNotPaused
    {
        if (bytes(badgeType).length == 0) revert EmptyBadgeType();

        for (uint256 i = 0; i < recipients.length; i++) {
            address to = recipients[i];

            // Skip if address is invalid or already has badge
            if (to == address(0)) continue;
            if (_hasBadgeType[to][badgeType]) continue;

            // Create badge
            uint256 badgeId = ++_nextBadgeId;

            _badges[badgeId] =
                Badge({ recipient: to, badgeType: badgeType, timestamp: block.timestamp });

            _userBadges[to].push(badgeType);
            _hasBadgeType[to][badgeType] = true;

            emit BadgeMinted(to, badgeType, badgeId, block.timestamp);
        }
    }

    /**
     * @notice Get all badges for a user
     * @param user The address to check
     * @return Array of badge types owned by the user
     */
    function getBadges(address user) external view returns (string[] memory) {
        return _userBadges[user];
    }

    /**
     * @notice Check if a user has a specific badge
     * @param user The address to check
     * @param badgeType The badge type to check for
     * @return True if the user has the badge
     */
    function hasBadge(address user, string calldata badgeType) external view returns (bool) {
        return _hasBadgeType[user][badgeType];
    }

    /**
     * @notice Get the number of badges a user has
     * @param user The address to check
     * @return The number of badges
     */
    function getBadgeCount(address user) external view returns (uint256) {
        return _userBadges[user].length;
    }

    /**
     * @notice Get badge details by ID
     * @param badgeId The badge ID
     * @return recipient The badge recipient
     * @return badgeType The badge type
     * @return timestamp When the badge was issued
     */
    function getBadgeDetails(uint256 badgeId)
        external
        view
        returns (address recipient, string memory badgeType, uint256 timestamp)
    {
        Badge memory badge = _badges[badgeId];
        return (badge.recipient, badge.badgeType, badge.timestamp);
    }

    /**
     * @notice Get total number of badges issued
     * @return The total badge count
     */
    function totalBadges() external view returns (uint256) {
        return _nextBadgeId;
    }

    /**
     * @notice Grant minter role to an address
     * @param minter The address to grant minter role
     */
    function grantMinterRole(address minter) external onlyRole(DEFAULT_ADMIN_ROLE) {
        grantRole(MINTER_ROLE, minter);
        emit MinterRoleGranted(minter);
    }

    /**
     * @notice Revoke minter role from an address
     * @param minter The address to revoke minter role from
     */
    function revokeMinterRole(address minter) external onlyRole(DEFAULT_ADMIN_ROLE) {
        revokeRole(MINTER_ROLE, minter);
        emit MinterRoleRevoked(minter);
    }

    /**
     * @notice Pause badge issuance
     * @dev Only admin can pause
     */
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    /**
     * @notice Unpause badge issuance
     * @dev Only admin can unpause
     */
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }

    /**
     * @dev Override supportsInterface for AccessControl
     */
    function supportsInterface(bytes4 interfaceId) public view override returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
