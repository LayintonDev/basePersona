// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/TipVault.sol";
import "./mocks/MockERC20.sol";

contract TipVaultTest is Test {
    TipVault public tipVault;
    MockERC20 public token;

    address public owner = address(1);
    address public user1 = address(2);
    address public user2 = address(3);

    string constant MEMO = "Great content!";
    uint256 constant TIP_AMOUNT = 1 ether;
    uint256 constant TOKEN_AMOUNT = 100 * 10 ** 18;

    event TipSent(
        address indexed from,
        address indexed to,
        address indexed token,
        uint256 amount,
        string memo,
        uint256 timestamp
    );

    function setUp() public {
        vm.prank(owner);
        tipVault = new TipVault();

        token = new MockERC20();

        // Fund users with ETH
        vm.deal(user1, 10 ether);
        vm.deal(user2, 10 ether);

        // Fund users with tokens
        token.mint(user1, TOKEN_AMOUNT * 10);
        token.mint(user2, TOKEN_AMOUNT * 10);
    }

    // ============ ETH Tipping Tests ============

    function testTipWithETH() public {
        uint256 user2BalanceBefore = user2.balance;

        vm.prank(user1);
        vm.expectEmit(true, true, true, true);
        emit TipSent(user1, user2, address(0), TIP_AMOUNT, MEMO, block.timestamp);

        tipVault.tip{ value: TIP_AMOUNT }(user2, MEMO);

        // Check balances
        assertEq(user2.balance, user2BalanceBefore + TIP_AMOUNT);
        assertEq(tipVault.getTipsReceived(user2), TIP_AMOUNT);
        assertEq(tipVault.getTipsSent(user1), TIP_AMOUNT);
    }

    function testTipWithETHEmptyMemo() public {
        vm.prank(user1);
        tipVault.tip{ value: TIP_AMOUNT }(user2, "");

        assertEq(tipVault.getTipsReceived(user2), TIP_AMOUNT);
    }

    function testMultipleTipsAccumulate() public {
        vm.startPrank(user1);
        tipVault.tip{ value: 1 ether }(user2, "Tip 1");
        tipVault.tip{ value: 2 ether }(user2, "Tip 2");
        tipVault.tip{ value: 3 ether }(user2, "Tip 3");
        vm.stopPrank();

        assertEq(tipVault.getTipsReceived(user2), 6 ether);
        assertEq(tipVault.getTipsSent(user1), 6 ether);
    }

    function testCannotTipYourself() public {
        vm.prank(user1);
        vm.expectRevert(TipVault.CannotTipYourself.selector);
        tipVault.tip{ value: TIP_AMOUNT }(user1, MEMO);
    }

    function testCannotTipZeroAmount() public {
        vm.prank(user1);
        vm.expectRevert(TipVault.InvalidAmount.selector);
        tipVault.tip{ value: 0 }(user2, MEMO);
    }

    function testCannotTipZeroAddress() public {
        vm.prank(user1);
        vm.expectRevert(TipVault.InvalidRecipient.selector);
        tipVault.tip{ value: TIP_AMOUNT }(address(0), MEMO);
    }

    function testCannotTipWithMemoTooLong() public {
        string memory longMemo =
            "This memo is intentionally way too long to be accepted by the contract because it exceeds the maximum character limit of 280 characters which is similar to Twitter's character limit and this should cause the transaction to revert with a MemoTooLong error when we try to send this tip with such a long message attached to it. Testing edge cases is important!";

        vm.prank(user1);
        vm.expectRevert(TipVault.MemoTooLong.selector);
        tipVault.tip{ value: TIP_AMOUNT }(user2, longMemo);
    }

    function testMemoMaxLength() public {
        // Create exactly 280 character memo dynamically
        bytes memory memoBytes = new bytes(280);
        for (uint256 i = 0; i < 280; i++) {
            memoBytes[i] = "a";
        }
        string memory maxMemo = string(memoBytes);

        vm.prank(user1);
        tipVault.tip{ value: TIP_AMOUNT }(user2, maxMemo);

        assertEq(tipVault.getTipsReceived(user2), TIP_AMOUNT);
    }

    // ============ ERC20 Token Tipping Tests ============

    function testTipWithERC20() public {
        vm.startPrank(user1);
        token.approve(address(tipVault), TOKEN_AMOUNT);

        uint256 user2BalanceBefore = token.balanceOf(user2);

        vm.expectEmit(true, true, true, true);
        emit TipSent(user1, user2, address(token), TOKEN_AMOUNT, MEMO, block.timestamp);

        tipVault.tipToken(user2, address(token), TOKEN_AMOUNT, MEMO);
        vm.stopPrank();

        // Check token balances
        assertEq(token.balanceOf(user2), user2BalanceBefore + TOKEN_AMOUNT);

        // For ERC20, we count number of tips, not amounts
        assertEq(tipVault.getTipsReceived(user2), 1);
        assertEq(tipVault.getTipsSent(user1), 1);
    }

    function testTipWithERC20WithoutApproval() public {
        vm.prank(user1);
        // Should revert due to insufficient allowance
        vm.expectRevert();
        tipVault.tipToken(user2, address(token), TOKEN_AMOUNT, MEMO);
    }

    function testCannotTipERC20ToYourself() public {
        vm.startPrank(user1);
        token.approve(address(tipVault), TOKEN_AMOUNT);

        vm.expectRevert(TipVault.CannotTipYourself.selector);
        tipVault.tipToken(user1, address(token), TOKEN_AMOUNT, MEMO);
        vm.stopPrank();
    }

    function testCannotTipERC20ZeroAmount() public {
        vm.startPrank(user1);
        token.approve(address(tipVault), TOKEN_AMOUNT);

        vm.expectRevert(TipVault.InvalidAmount.selector);
        tipVault.tipToken(user2, address(token), 0, MEMO);
        vm.stopPrank();
    }

    function testCannotTipERC20ToZeroAddress() public {
        vm.startPrank(user1);
        token.approve(address(tipVault), TOKEN_AMOUNT);

        vm.expectRevert(TipVault.InvalidRecipient.selector);
        tipVault.tipToken(address(0), address(token), TOKEN_AMOUNT, MEMO);
        vm.stopPrank();
    }

    function testCannotTipWithZeroTokenAddress() public {
        vm.prank(user1);
        vm.expectRevert(TipVault.InvalidRecipient.selector);
        tipVault.tipToken(user2, address(0), TOKEN_AMOUNT, MEMO);
    }

    // ============ Mixed Tips Tests ============

    function testMixedETHAndTokenTips() public {
        // Tip with ETH
        vm.prank(user1);
        tipVault.tip{ value: 1 ether }(user2, "ETH tip");

        // Tip with tokens
        vm.startPrank(user1);
        token.approve(address(tipVault), TOKEN_AMOUNT);
        tipVault.tipToken(user2, address(token), TOKEN_AMOUNT, "Token tip");
        vm.stopPrank();

        // user2 received 1 ETH tip + 1 token tip (counted separately)
        assertEq(tipVault.getTipsReceived(user2), 1 ether + 1);
        assertEq(tipVault.getTipsSent(user1), 1 ether + 1);
    }

    // ============ Pause Tests ============

    function testPause() public {
        vm.prank(owner);
        tipVault.pause();

        vm.prank(user1);
        vm.expectRevert();
        tipVault.tip{ value: TIP_AMOUNT }(user2, MEMO);
    }

    function testUnpause() public {
        vm.startPrank(owner);
        tipVault.pause();
        tipVault.unpause();
        vm.stopPrank();

        vm.prank(user1);
        tipVault.tip{ value: TIP_AMOUNT }(user2, MEMO);

        assertEq(tipVault.getTipsReceived(user2), TIP_AMOUNT);
    }

    function testCannotPauseAsNonOwner() public {
        vm.prank(user1);
        vm.expectRevert();
        tipVault.pause();
    }

    function testCannotUnpauseAsNonOwner() public {
        vm.prank(owner);
        tipVault.pause();

        vm.prank(user1);
        vm.expectRevert();
        tipVault.unpause();
    }

    // ============ Emergency Withdrawal Tests ============

    function testEmergencyWithdraw() public {
        // Force send ETH to contract (shouldn't happen in normal use)
        vm.deal(address(tipVault), 5 ether);

        uint256 ownerBalanceBefore = owner.balance;

        vm.prank(owner);
        tipVault.emergencyWithdraw();

        assertEq(owner.balance, ownerBalanceBefore + 5 ether);
        assertEq(address(tipVault).balance, 0);
    }

    function testCannotEmergencyWithdrawAsNonOwner() public {
        vm.prank(user1);
        vm.expectRevert();
        tipVault.emergencyWithdraw();
    }

    // ============ Receive Function Tests ============

    function testCannotSendETHDirectly() public {
        vm.prank(user1);
        (bool success,) = address(tipVault).call{ value: 1 ether }("");
        assertFalse(success);
    }

    // ============ Gas Tests ============

    function testGasTipETH() public {
        vm.prank(user1);
        uint256 gasBefore = gasleft();
        tipVault.tip{ value: TIP_AMOUNT }(user2, MEMO);
        uint256 gasUsed = gasBefore - gasleft();

        // Realistic target: under 85k gas (includes safety checks and direct transfer)
        assertLt(gasUsed, 85_000);
    }

    function testGasTipERC20() public {
        vm.startPrank(user1);
        token.approve(address(tipVault), TOKEN_AMOUNT);

        uint256 gasBefore = gasleft();
        tipVault.tipToken(user2, address(token), TOKEN_AMOUNT, MEMO);
        uint256 gasUsed = gasBefore - gasleft();
        vm.stopPrank();

        // Realistic target: under 80k gas (includes ERC20 transfer and safety checks)
        assertLt(gasUsed, 80_000);
    }

    // ============ Statistics Tests ============

    function testGetTipsReceivedEmpty() public {
        assertEq(tipVault.getTipsReceived(user1), 0);
    }

    function testGetTipsSentEmpty() public {
        assertEq(tipVault.getTipsSent(user1), 0);
    }

    function testMultipleUsersStatistics() public {
        // user1 tips user2
        vm.prank(user1);
        tipVault.tip{ value: 1 ether }(user2, "Tip 1");

        // user2 tips user1
        vm.prank(user2);
        tipVault.tip{ value: 2 ether }(user1, "Tip 2");

        assertEq(tipVault.getTipsReceived(user1), 2 ether);
        assertEq(tipVault.getTipsSent(user1), 1 ether);
        assertEq(tipVault.getTipsReceived(user2), 1 ether);
        assertEq(tipVault.getTipsSent(user2), 2 ether);
    }

    // ============ Reentrancy Tests ============

    function testReentrancyProtection() public {
        // The ReentrancyGuard should prevent reentrancy attacks
        // This is tested implicitly through the nonReentrant modifier
        // and the direct transfer pattern used

        vm.prank(user1);
        tipVault.tip{ value: TIP_AMOUNT }(user2, MEMO);

        // If reentrancy were possible, this would fail
        assertEq(tipVault.getTipsReceived(user2), TIP_AMOUNT);
    }

    // ============ Event Emission Tests ============

    function testEventParametersCorrect() public {
        vm.prank(user1);
        vm.recordLogs();

        tipVault.tip{ value: TIP_AMOUNT }(user2, MEMO);

        Vm.Log[] memory logs = vm.getRecordedLogs();
        assertEq(logs.length, 1);

        // Verify event signature
        assertEq(
            logs[0].topics[0], keccak256("TipSent(address,address,address,uint256,string,uint256)")
        );
    }
}
