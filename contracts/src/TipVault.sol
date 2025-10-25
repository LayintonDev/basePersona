// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { IERC20 } from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import { SafeERC20 } from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { ReentrancyGuard } from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import { Pausable } from "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title TipVault
 * @notice Enables users to tip each other with ETH or ERC20 tokens
 * @dev Includes memo support and instant transfers
 */
contract TipVault is Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    // State variables
    mapping(address => uint256) private _tipsReceived;
    mapping(address => uint256) private _tipsSent;

    // Constants
    uint256 public constant MAX_MEMO_LENGTH = 280;

    // Events
    event TipSent( // address(0) for ETH
        address indexed from,
        address indexed to,
        address indexed token,
        uint256 amount,
        string memo,
        uint256 timestamp
    );

    // Errors
    error CannotTipYourself();
    error InvalidAmount();
    error InvalidRecipient();
    error MemoTooLong();
    error TransferFailed();

    constructor() Ownable(msg.sender) { }

    /**
     * @notice Tip a user with native ETH
     * @param to The recipient address
     * @param memo Optional message with the tip (max 280 chars)
     */
    function tip(address to, string calldata memo) external payable nonReentrant whenNotPaused {
        // Validations
        if (to == address(0)) revert InvalidRecipient();
        if (to == msg.sender) revert CannotTipYourself();
        if (msg.value == 0) revert InvalidAmount();
        if (bytes(memo).length > MAX_MEMO_LENGTH) revert MemoTooLong();

        // Update statistics
        _tipsReceived[to] += msg.value;
        _tipsSent[msg.sender] += msg.value;

        // Transfer ETH directly to recipient
        (bool success,) = to.call{ value: msg.value }("");
        if (!success) revert TransferFailed();

        emit TipSent(
            msg.sender,
            to,
            address(0), // address(0) represents ETH
            msg.value,
            memo,
            block.timestamp
        );
    }

    /**
     * @notice Tip a user with ERC20 tokens
     * @param to The recipient address
     * @param token The ERC20 token address
     * @param amount The amount of tokens to tip
     * @param memo Optional message with the tip (max 280 chars)
     */
    function tipToken(address to, address token, uint256 amount, string calldata memo)
        external
        nonReentrant
        whenNotPaused
    {
        // Validations
        if (to == address(0)) revert InvalidRecipient();
        if (to == msg.sender) revert CannotTipYourself();
        if (token == address(0)) revert InvalidRecipient();
        if (amount == 0) revert InvalidAmount();
        if (bytes(memo).length > MAX_MEMO_LENGTH) revert MemoTooLong();

        // Update statistics (using token amount, not ETH value)
        _tipsReceived[to] += 1; // Count number of tips received
        _tipsSent[msg.sender] += 1; // Count number of tips sent

        // Transfer tokens directly from sender to recipient
        IERC20(token).safeTransferFrom(msg.sender, to, amount);

        emit TipSent(msg.sender, to, token, amount, memo, block.timestamp);
    }

    /**
     * @notice Get total ETH tips received by a user
     * @param user The address to check
     * @return The total amount of ETH tips received
     */
    function getTipsReceived(address user) external view returns (uint256) {
        return _tipsReceived[user];
    }

    /**
     * @notice Get total ETH tips sent by a user
     * @param user The address to check
     * @return The total amount of ETH tips sent
     */
    function getTipsSent(address user) external view returns (uint256) {
        return _tipsSent[user];
    }

    /**
     * @notice Emergency pause function
     * @dev Only owner can pause
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice Unpause the contract
     * @dev Only owner can unpause
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @notice Emergency withdrawal function (if ETH gets stuck)
     * @dev Only owner can withdraw, should never be needed in normal operation
     */
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        if (balance > 0) {
            (bool success,) = owner().call{ value: balance }("");
            if (!success) revert TransferFailed();
        }
    }

    /**
     * @dev Fallback function to reject direct ETH sends
     */
    receive() external payable {
        revert("Use tip() function to send tips");
    }
}
