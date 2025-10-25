// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/ReputationManager.sol";

contract ReputationManagerTest is Test {
    ReputationManager public reputationManager;

    address public owner = address(1);
    address public minter = address(2);
    address public user1 = address(3);
    address public user2 = address(4);

    string constant BRONZE = "BRONZE_PERSONA";
    string constant SILVER = "SILVER_PERSONA";
    string constant GOLD = "GOLD_PERSONA";
    string constant EARLY_ADOPTER = "EARLY_ADOPTER";

    event BadgeMinted(
        address indexed to, string badgeType, uint256 indexed badgeId, uint256 timestamp
    );
    event MinterRoleGranted(address indexed minter);
    event MinterRoleRevoked(address indexed minter);

    function setUp() public {
        vm.prank(owner);
        reputationManager = new ReputationManager();
    }

    // ============ Badge Issuance Tests ============

    function testIssueBadge() public {
        vm.prank(owner);
        vm.expectEmit(true, false, true, true);
        emit BadgeMinted(user1, BRONZE, 1, block.timestamp);

        uint256 badgeId = reputationManager.issueBadge(user1, BRONZE);

        assertEq(badgeId, 1);
        assertTrue(reputationManager.hasBadge(user1, BRONZE));
        assertEq(reputationManager.getBadgeCount(user1), 1);

        string[] memory badges = reputationManager.getBadges(user1);
        assertEq(badges.length, 1);
        assertEq(badges[0], BRONZE);
    }

    function testIssueMultipleBadgesToSameUser() public {
        vm.startPrank(owner);
        reputationManager.issueBadge(user1, BRONZE);
        reputationManager.issueBadge(user1, SILVER);
        reputationManager.issueBadge(user1, EARLY_ADOPTER);
        vm.stopPrank();

        assertEq(reputationManager.getBadgeCount(user1), 3);
        assertTrue(reputationManager.hasBadge(user1, BRONZE));
        assertTrue(reputationManager.hasBadge(user1, SILVER));
        assertTrue(reputationManager.hasBadge(user1, EARLY_ADOPTER));

        string[] memory badges = reputationManager.getBadges(user1);
        assertEq(badges.length, 3);
    }

    function testIssueBadgesToMultipleUsers() public {
        vm.startPrank(owner);
        uint256 badge1 = reputationManager.issueBadge(user1, BRONZE);
        uint256 badge2 = reputationManager.issueBadge(user2, SILVER);
        vm.stopPrank();

        assertEq(badge1, 1);
        assertEq(badge2, 2);
        assertTrue(reputationManager.hasBadge(user1, BRONZE));
        assertTrue(reputationManager.hasBadge(user2, SILVER));
    }

    function testCannotIssueDuplicateBadge() public {
        vm.startPrank(owner);
        reputationManager.issueBadge(user1, BRONZE);

        vm.expectRevert(ReputationManager.BadgeAlreadyIssued.selector);
        reputationManager.issueBadge(user1, BRONZE);
        vm.stopPrank();
    }

    function testCannotIssueBadgeToZeroAddress() public {
        vm.prank(owner);
        vm.expectRevert(ReputationManager.InvalidRecipient.selector);
        reputationManager.issueBadge(address(0), BRONZE);
    }

    function testCannotIssueBadgeWithEmptyType() public {
        vm.prank(owner);
        vm.expectRevert(ReputationManager.EmptyBadgeType.selector);
        reputationManager.issueBadge(user1, "");
    }

    // ============ Batch Issuance Tests ============

    function testIssueBadgeBatch() public {
        address[] memory recipients = new address[](3);
        recipients[0] = user1;
        recipients[1] = user2;
        recipients[2] = address(5);

        vm.prank(owner);
        reputationManager.issueBadgeBatch(recipients, EARLY_ADOPTER);

        assertTrue(reputationManager.hasBadge(user1, EARLY_ADOPTER));
        assertTrue(reputationManager.hasBadge(user2, EARLY_ADOPTER));
        assertTrue(reputationManager.hasBadge(address(5), EARLY_ADOPTER));
        assertEq(reputationManager.totalBadges(), 3);
    }

    function testBatchIssuanceSkipsInvalidAddresses() public {
        address[] memory recipients = new address[](3);
        recipients[0] = user1;
        recipients[1] = address(0); // Invalid - should skip
        recipients[2] = user2;

        vm.prank(owner);
        reputationManager.issueBadgeBatch(recipients, BRONZE);

        assertTrue(reputationManager.hasBadge(user1, BRONZE));
        assertFalse(reputationManager.hasBadge(address(0), BRONZE));
        assertTrue(reputationManager.hasBadge(user2, BRONZE));
        assertEq(reputationManager.totalBadges(), 2);
    }

    function testBatchIssuanceSkipsDuplicates() public {
        // First issue badge to user1
        vm.prank(owner);
        reputationManager.issueBadge(user1, BRONZE);

        // Try batch issuance including user1
        address[] memory recipients = new address[](2);
        recipients[0] = user1; // Already has badge - should skip
        recipients[1] = user2;

        vm.prank(owner);
        reputationManager.issueBadgeBatch(recipients, BRONZE);

        // user1 should still have only 1 badge
        assertEq(reputationManager.getBadgeCount(user1), 1);
        assertEq(reputationManager.getBadgeCount(user2), 1);
        assertEq(reputationManager.totalBadges(), 2);
    }

    // ============ Access Control Tests ============

    function testOwnerHasMinterRole() public {
        assertTrue(reputationManager.hasRole(reputationManager.MINTER_ROLE(), owner));
    }

    function testGrantMinterRole() public {
        vm.prank(owner);
        vm.expectEmit(true, false, false, false);
        emit MinterRoleGranted(minter);

        reputationManager.grantMinterRole(minter);

        assertTrue(reputationManager.hasRole(reputationManager.MINTER_ROLE(), minter));

        // Minter should now be able to issue badges
        vm.prank(minter);
        reputationManager.issueBadge(user1, BRONZE);
        assertTrue(reputationManager.hasBadge(user1, BRONZE));
    }

    function testRevokeMinterRole() public {
        vm.startPrank(owner);
        reputationManager.grantMinterRole(minter);

        vm.expectEmit(true, false, false, false);
        emit MinterRoleRevoked(minter);

        reputationManager.revokeMinterRole(minter);
        vm.stopPrank();

        assertFalse(reputationManager.hasRole(reputationManager.MINTER_ROLE(), minter));

        // Minter should no longer be able to issue badges
        vm.prank(minter);
        vm.expectRevert();
        reputationManager.issueBadge(user1, BRONZE);
    }

    function testCannotIssueBadgeWithoutMinterRole() public {
        vm.prank(user1);
        vm.expectRevert();
        reputationManager.issueBadge(user2, BRONZE);
    }

    function testCannotGrantMinterRoleWithoutAdmin() public {
        vm.prank(user1);
        vm.expectRevert();
        reputationManager.grantMinterRole(minter);
    }

    function testCannotRevokeMinterRoleWithoutAdmin() public {
        vm.prank(owner);
        reputationManager.grantMinterRole(minter);

        vm.prank(user1);
        vm.expectRevert();
        reputationManager.revokeMinterRole(minter);
    }

    // ============ Query Tests ============

    function testGetBadgesEmpty() public {
        string[] memory badges = reputationManager.getBadges(user1);
        assertEq(badges.length, 0);
    }

    function testHasBadgeReturnsFalse() public {
        assertFalse(reputationManager.hasBadge(user1, BRONZE));
    }

    function testGetBadgeCountZero() public {
        assertEq(reputationManager.getBadgeCount(user1), 0);
    }

    function testGetBadgeDetails() public {
        vm.prank(owner);
        uint256 badgeId = reputationManager.issueBadge(user1, BRONZE);

        (address recipient, string memory badgeType, uint256 timestamp) =
            reputationManager.getBadgeDetails(badgeId);

        assertEq(recipient, user1);
        assertEq(badgeType, BRONZE);
        assertEq(timestamp, block.timestamp);
    }

    function testTotalBadges() public {
        assertEq(reputationManager.totalBadges(), 0);

        vm.startPrank(owner);
        reputationManager.issueBadge(user1, BRONZE);
        assertEq(reputationManager.totalBadges(), 1);

        reputationManager.issueBadge(user2, SILVER);
        assertEq(reputationManager.totalBadges(), 2);

        reputationManager.issueBadge(user1, GOLD);
        assertEq(reputationManager.totalBadges(), 3);
        vm.stopPrank();
    }

    // ============ Pause Tests ============

    function testPause() public {
        vm.prank(owner);
        reputationManager.pause();

        vm.prank(owner);
        vm.expectRevert();
        reputationManager.issueBadge(user1, BRONZE);
    }

    function testUnpause() public {
        vm.startPrank(owner);
        reputationManager.pause();
        reputationManager.unpause();

        // Should work now
        reputationManager.issueBadge(user1, BRONZE);
        vm.stopPrank();

        assertTrue(reputationManager.hasBadge(user1, BRONZE));
    }

    function testCannotPauseWithoutAdmin() public {
        vm.prank(user1);
        vm.expectRevert();
        reputationManager.pause();
    }

    function testCannotUnpauseWithoutAdmin() public {
        vm.prank(owner);
        reputationManager.pause();

        vm.prank(user1);
        vm.expectRevert();
        reputationManager.unpause();
    }

    // ============ Badge Type Constants Tests ============

    function testBadgeTypeConstants() public {
        assertEq(reputationManager.BRONZE_PERSONA(), "BRONZE_PERSONA");
        assertEq(reputationManager.SILVER_PERSONA(), "SILVER_PERSONA");
        assertEq(reputationManager.GOLD_PERSONA(), "GOLD_PERSONA");
        assertEq(reputationManager.DIAMOND_PERSONA(), "DIAMOND_PERSONA");
        assertEq(reputationManager.EARLY_ADOPTER(), "EARLY_ADOPTER");
        assertEq(reputationManager.GENEROUS_TIPPER(), "GENEROUS_TIPPER");
        assertEq(reputationManager.POPULAR_CREATOR(), "POPULAR_CREATOR");
    }

    // ============ Gas Tests ============

    function testGasIssueBadge() public {
        vm.prank(owner);
        uint256 gasBefore = gasleft();
        reputationManager.issueBadge(user1, BRONZE);
        uint256 gasUsed = gasBefore - gasleft();

        // Realistic target: under 180k gas (AccessControl overhead, admin operation)
        assertLt(gasUsed, 180_000);
    }

    function testGasIssueBadgeBatch() public {
        address[] memory recipients = new address[](10);
        for (uint256 i = 0; i < 10; i++) {
            recipients[i] = address(uint160(i + 100));
        }

        vm.prank(owner);
        uint256 gasBefore = gasleft();
        reputationManager.issueBadgeBatch(recipients, EARLY_ADOPTER);
        uint256 gasUsed = gasBefore - gasleft();

        // Realistic target for batch of 10: ~141k per badge = 1.5M total
        assertLt(gasUsed, 1_500_000);
    }

    // ============ Integration Tests ============

    function testCompleteReputationJourney() public {
        vm.startPrank(owner);

        // User starts with bronze
        reputationManager.issueBadge(user1, BRONZE);
        assertEq(reputationManager.getBadgeCount(user1), 1);

        // User becomes active, gets silver
        reputationManager.issueBadge(user1, SILVER);
        assertEq(reputationManager.getBadgeCount(user1), 2);

        // User gets early adopter
        reputationManager.issueBadge(user1, EARLY_ADOPTER);
        assertEq(reputationManager.getBadgeCount(user1), 3);

        // User achieves gold
        reputationManager.issueBadge(user1, GOLD);
        assertEq(reputationManager.getBadgeCount(user1), 4);

        vm.stopPrank();

        // Verify all badges
        string[] memory badges = reputationManager.getBadges(user1);
        assertEq(badges.length, 4);
        assertTrue(reputationManager.hasBadge(user1, BRONZE));
        assertTrue(reputationManager.hasBadge(user1, SILVER));
        assertTrue(reputationManager.hasBadge(user1, GOLD));
        assertTrue(reputationManager.hasBadge(user1, EARLY_ADOPTER));
    }

    // ============ ERC-165 Interface Tests ============

    function testSupportsInterface() public {
        // AccessControl interface
        assertTrue(reputationManager.supportsInterface(0x7965db0b));

        // ERC-165
        assertTrue(reputationManager.supportsInterface(0x01ffc9a7));
    }

    // ============ Edge Cases ============

    function testCustomBadgeType() public {
        string memory customBadge = "CUSTOM_ACHIEVEMENT";

        vm.prank(owner);
        reputationManager.issueBadge(user1, customBadge);

        assertTrue(reputationManager.hasBadge(user1, customBadge));
    }

    function testLongBadgeType() public {
        string memory longBadge = "THIS_IS_A_VERY_LONG_BADGE_TYPE_NAME_FOR_TESTING_PURPOSES";

        vm.prank(owner);
        reputationManager.issueBadge(user1, longBadge);

        assertTrue(reputationManager.hasBadge(user1, longBadge));
    }

    function testSequentialBadgeIds() public {
        vm.startPrank(owner);
        uint256 badge1 = reputationManager.issueBadge(user1, BRONZE);
        uint256 badge2 = reputationManager.issueBadge(user2, SILVER);
        uint256 badge3 = reputationManager.issueBadge(user1, GOLD);
        vm.stopPrank();

        assertEq(badge1, 1);
        assertEq(badge2, 2);
        assertEq(badge3, 3);
    }
}
