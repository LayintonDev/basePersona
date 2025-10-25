// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/HandleRegistry.sol";

contract HandleRegistryTest is Test {
    HandleRegistry public registry;

    address public owner = address(1);
    address public user1 = address(2);
    address public user2 = address(3);

    string constant VALID_HANDLE = "alice";
    string constant VALID_HANDLE_2 = "bob123";
    string constant METADATA_CID = "QmTest123";

    event HandleClaimed(address indexed owner, string handle, string metadataCID);
    event MetadataUpdated(address indexed owner, string metadataCID);

    function setUp() public {
        vm.prank(owner);
        registry = new HandleRegistry();
    }

    // ============ Claim Handle Tests ============

    function testClaimHandle() public {
        vm.prank(user1);
        vm.expectEmit(true, false, false, true);
        emit HandleClaimed(user1, VALID_HANDLE, METADATA_CID);

        registry.claimHandle(VALID_HANDLE, METADATA_CID);

        assertEq(registry.resolveHandle(VALID_HANDLE), user1);
        assertEq(registry.ownerHandle(user1), VALID_HANDLE);
        assertEq(registry.getMetadata(user1), METADATA_CID);
    }

    function testClaimHandleCaseInsensitive() public {
        vm.prank(user1);
        registry.claimHandle("Alice", METADATA_CID);

        // Should resolve both cases to same address
        assertEq(registry.resolveHandle("alice"), user1);
        assertEq(registry.resolveHandle("ALICE"), user1);
        assertEq(registry.resolveHandle("Alice"), user1);

        // Original case should be stored
        assertEq(registry.ownerHandle(user1), "Alice");
    }

    function testCannotClaimDuplicateHandle() public {
        vm.prank(user1);
        registry.claimHandle(VALID_HANDLE, METADATA_CID);

        vm.prank(user2);
        vm.expectRevert(HandleRegistry.HandleAlreadyTaken.selector);
        registry.claimHandle(VALID_HANDLE, METADATA_CID);
    }

    function testCannotClaimDuplicateHandleCaseInsensitive() public {
        vm.prank(user1);
        registry.claimHandle("alice", METADATA_CID);

        vm.prank(user2);
        vm.expectRevert(HandleRegistry.HandleAlreadyTaken.selector);
        registry.claimHandle("ALICE", METADATA_CID);
    }

    function testCanReclaimOwnHandle() public {
        vm.startPrank(user1);
        registry.claimHandle(VALID_HANDLE, METADATA_CID);

        // Claim a different handle (should release old one)
        registry.claimHandle(VALID_HANDLE_2, "QmNew123");
        vm.stopPrank();

        // Old handle should be available
        assertEq(registry.resolveHandle(VALID_HANDLE), address(0));
        assertEq(registry.ownerHandle(user1), VALID_HANDLE_2);

        // User2 can now claim the old handle
        vm.prank(user2);
        registry.claimHandle(VALID_HANDLE, METADATA_CID);
        assertEq(registry.resolveHandle(VALID_HANDLE), user2);
    }

    // ============ Handle Validation Tests ============

    function testHandleTooShort() public {
        vm.prank(user1);
        vm.expectRevert(HandleRegistry.HandleTooShort.selector);
        registry.claimHandle("ab", METADATA_CID);
    }

    function testHandleTooLong() public {
        vm.prank(user1);
        vm.expectRevert(HandleRegistry.HandleTooLong.selector);
        registry.claimHandle("thishandleistoolongfortherules", METADATA_CID);
    }

    function testHandleMinimumLength() public {
        vm.prank(user1);
        registry.claimHandle("abc", METADATA_CID); // 3 chars - should pass
        assertEq(registry.ownerHandle(user1), "abc");
    }

    function testHandleMaximumLength() public {
        vm.prank(user1);
        registry.claimHandle("abcdefghij1234567890", METADATA_CID); // 20 chars - should pass
        assertEq(registry.ownerHandle(user1), "abcdefghij1234567890");
    }

    function testHandleInvalidCharacters() public {
        vm.startPrank(user1);

        // Test underscore (invalid)
        vm.expectRevert(HandleRegistry.HandleInvalid.selector);
        registry.claimHandle("alice_bob", METADATA_CID);

        // Test space (invalid)
        vm.expectRevert(HandleRegistry.HandleInvalid.selector);
        registry.claimHandle("alice bob", METADATA_CID);

        // Test special chars (invalid)
        vm.expectRevert(HandleRegistry.HandleInvalid.selector);
        registry.claimHandle("alice@bob", METADATA_CID);

        vm.stopPrank();
    }

    function testHandleValidCharacters() public {
        vm.startPrank(user1);

        // Alphanumeric
        registry.claimHandle("alice123", METADATA_CID);
        assertEq(registry.ownerHandle(user1), "alice123");

        // Claim new handle to test hyphen
        registry.claimHandle("alice-bob", METADATA_CID);
        assertEq(registry.ownerHandle(user1), "alice-bob");

        vm.stopPrank();
    }

    // ============ Metadata Tests ============

    function testUpdateMetadata() public {
        vm.startPrank(user1);
        registry.claimHandle(VALID_HANDLE, METADATA_CID);

        string memory newCID = "QmNew456";
        vm.expectEmit(true, false, false, true);
        emit MetadataUpdated(user1, newCID);

        registry.updateMetadata(newCID);
        vm.stopPrank();

        assertEq(registry.getMetadata(user1), newCID);
    }

    function testCannotUpdateMetadataWithoutHandle() public {
        vm.prank(user1);
        vm.expectRevert(HandleRegistry.NoHandleClaimed.selector);
        registry.updateMetadata(METADATA_CID);
    }

    // ============ Query Tests ============

    function testResolveNonExistentHandle() public {
        assertEq(registry.resolveHandle("nonexistent"), address(0));
    }

    function testOwnerHandleWithNoHandle() public {
        assertEq(registry.ownerHandle(user1), "");
    }

    function testIsHandleAvailable() public {
        assertTrue(registry.isHandleAvailable(VALID_HANDLE));

        vm.prank(user1);
        registry.claimHandle(VALID_HANDLE, METADATA_CID);

        assertFalse(registry.isHandleAvailable(VALID_HANDLE));
        assertFalse(registry.isHandleAvailable("ALICE")); // Case insensitive
    }

    function testGetMetadataEmpty() public {
        assertEq(registry.getMetadata(user1), "");
    }

    // ============ Gas Tests ============

    function testGasClaimHandle() public {
        vm.prank(user1);
        uint256 gasBefore = gasleft();
        registry.claimHandle(VALID_HANDLE, METADATA_CID);
        uint256 gasUsed = gasBefore - gasleft();

        // Should be under 100k gas (target from Phase 1 doc)
        assertLt(gasUsed, 100_000);
    }

    // ============ Fuzz Tests ============

    function testFuzzClaimHandle(string calldata handle) public {
        bytes memory handleBytes = bytes(handle);

        // Skip if invalid length
        if (handleBytes.length < 3 || handleBytes.length > 20) {
            return;
        }

        // Skip if contains invalid characters
        bool valid = true;
        for (uint256 i = 0; i < handleBytes.length; i++) {
            bytes1 char = handleBytes[i];
            bool isValid = (char >= 0x30 && char <= 0x39) // 0-9
                || (char >= 0x41 && char <= 0x5A) // A-Z
                || (char >= 0x61 && char <= 0x7A) // a-z
                || (char == 0x2D); // hyphen

            if (!isValid) {
                valid = false;
                break;
            }
        }

        if (!valid) return;

        // Should successfully claim
        vm.prank(user1);
        registry.claimHandle(handle, METADATA_CID);
        assertEq(registry.ownerHandle(user1), handle);
    }
}
