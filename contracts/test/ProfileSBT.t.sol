// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "../src/ProfileSBT.sol";

contract ProfileSBTTest is Test {
    ProfileSBT public profileSBT;

    address public owner = address(1);
    address public user1 = address(2);
    address public user2 = address(3);

    string constant METADATA_CID = "QmTest123";
    string constant METADATA_CID_2 = "QmTest456";

    event ProfileMinted(address indexed owner, uint256 indexed tokenId, string metadataCID);
    event MetadataUpdated(uint256 indexed tokenId, string metadataCID);
    event Locked(uint256 indexed tokenId);

    function setUp() public {
        vm.prank(owner);
        profileSBT = new ProfileSBT();
    }

    // ============ Mint Tests ============

    function testMintProfile() public {
        vm.expectEmit(true, true, false, true);
        emit ProfileMinted(user1, 1, METADATA_CID);

        vm.expectEmit(true, false, false, false);
        emit Locked(1);

        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);

        assertEq(tokenId, 1);
        assertEq(profileSBT.ownerOf(tokenId), user1);
        assertEq(profileSBT.balanceOf(user1), 1);
        assertTrue(profileSBT.hasProfile(user1));
        assertEq(profileSBT.tokenOfOwner(user1), tokenId);
    }

    function testMintMultipleProfiles() public {
        uint256 token1 = profileSBT.mintProfile(user1, METADATA_CID);
        uint256 token2 = profileSBT.mintProfile(user2, METADATA_CID_2);

        assertEq(token1, 1);
        assertEq(token2, 2);
        assertEq(profileSBT.ownerOf(token1), user1);
        assertEq(profileSBT.ownerOf(token2), user2);
    }

    function testCannotMintDuplicateProfile() public {
        profileSBT.mintProfile(user1, METADATA_CID);

        vm.expectRevert(ProfileSBT.ProfileAlreadyExists.selector);
        profileSBT.mintProfile(user1, METADATA_CID_2);
    }

    function testTotalSupply() public {
        assertEq(profileSBT.totalSupply(), 0);

        profileSBT.mintProfile(user1, METADATA_CID);
        assertEq(profileSBT.totalSupply(), 1);

        profileSBT.mintProfile(user2, METADATA_CID);
        assertEq(profileSBT.totalSupply(), 2);
    }

    // ============ Metadata Tests ============

    function testTokenURI() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);

        string memory expectedURI = string(abi.encodePacked("ipfs://", METADATA_CID));
        assertEq(profileSBT.tokenURI(tokenId), expectedURI);
    }

    function testUpdateMetadata() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);

        vm.prank(user1);
        vm.expectEmit(true, false, false, true);
        emit MetadataUpdated(tokenId, METADATA_CID_2);

        profileSBT.updateMetadata(tokenId, METADATA_CID_2);

        string memory expectedURI = string(abi.encodePacked("ipfs://", METADATA_CID_2));
        assertEq(profileSBT.tokenURI(tokenId), expectedURI);
    }

    function testCannotUpdateMetadataIfNotOwner() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);

        vm.prank(user2);
        vm.expectRevert(ProfileSBT.NotTokenOwner.selector);
        profileSBT.updateMetadata(tokenId, METADATA_CID_2);
    }

    function testTokenURINonExistentToken() public {
        vm.expectRevert();
        profileSBT.tokenURI(999);
    }

    // ============ Soulbound (Non-Transferable) Tests ============

    function testCannotTransfer() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);

        vm.prank(user1);
        vm.expectRevert(ProfileSBT.TokenIsLocked.selector);
        profileSBT.transferFrom(user1, user2, tokenId);
    }

    function testCannotSafeTransfer() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);

        vm.prank(user1);
        vm.expectRevert(ProfileSBT.TokenIsLocked.selector);
        profileSBT.safeTransferFrom(user1, user2, tokenId);
    }

    function testCannotApprove() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);

        vm.prank(user1);
        vm.expectRevert(ProfileSBT.TokenIsLocked.selector);
        profileSBT.approve(user2, tokenId);
    }

    function testCannotSetApprovalForAll() public {
        profileSBT.mintProfile(user1, METADATA_CID);

        vm.prank(user1);
        vm.expectRevert(ProfileSBT.TokenIsLocked.selector);
        profileSBT.setApprovalForAll(user2, true);
    }

    function testLockedStatus() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);
        assertTrue(profileSBT.locked(tokenId));
    }

    function testLockedNonExistentToken() public {
        vm.expectRevert();
        profileSBT.locked(999);
    }

    // ============ Query Tests ============

    function testHasProfile() public {
        assertFalse(profileSBT.hasProfile(user1));

        profileSBT.mintProfile(user1, METADATA_CID);
        assertTrue(profileSBT.hasProfile(user1));
    }

    function testTokenOfOwner() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);
        assertEq(profileSBT.tokenOfOwner(user1), tokenId);
    }

    function testTokenOfOwnerNoProfile() public {
        vm.expectRevert(ProfileSBT.NoProfileExists.selector);
        profileSBT.tokenOfOwner(user1);
    }

    // ============ ERC-721 Standard Tests ============

    function testName() public {
        assertEq(profileSBT.name(), "BasePersona Profile");
    }

    function testSymbol() public {
        assertEq(profileSBT.symbol(), "BPPROFILE");
    }

    function testBalanceOf() public {
        assertEq(profileSBT.balanceOf(user1), 0);

        profileSBT.mintProfile(user1, METADATA_CID);
        assertEq(profileSBT.balanceOf(user1), 1);
    }

    function testOwnerOf() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);
        assertEq(profileSBT.ownerOf(tokenId), user1);
    }

    function testOwnerOfNonExistent() public {
        vm.expectRevert();
        profileSBT.ownerOf(999);
    }

    // ============ ERC-165 Interface Tests ============

    function testSupportsInterface() public {
        // ERC-721
        assertTrue(profileSBT.supportsInterface(0x80ac58cd));

        // ERC-721 Metadata
        assertTrue(profileSBT.supportsInterface(0x5b5e139f));

        // ERC-165
        assertTrue(profileSBT.supportsInterface(0x01ffc9a7));

        // ERC-5192 (Locked/Soulbound)
        assertTrue(profileSBT.supportsInterface(0xb45a3c0e));
    }

    // ============ Gas Tests ============

    function testGasMintProfile() public {
        uint256 gasBefore = gasleft();
        profileSBT.mintProfile(user1, METADATA_CID);
        uint256 gasUsed = gasBefore - gasleft();

        // Realistic target: under 155k gas (ERC721 minting is complex, one-time operation)
        assertLt(gasUsed, 155_000);
    }

    function testGasUpdateMetadata() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);

        vm.prank(user1);
        uint256 gasBefore = gasleft();
        profileSBT.updateMetadata(tokenId, METADATA_CID_2);
        uint256 gasUsed = gasBefore - gasleft();

        // Metadata updates should be relatively cheap
        assertLt(gasUsed, 50_000);
    }

    // ============ Edge Cases ============

    function testMintToZeroAddress() public {
        // ERC721 _safeMint should revert for zero address
        vm.expectRevert();
        profileSBT.mintProfile(address(0), METADATA_CID);
    }

    function testEmptyMetadata() public {
        uint256 tokenId = profileSBT.mintProfile(user1, "");
        assertEq(profileSBT.tokenURI(tokenId), "");
    }

    function testUpdateToEmptyMetadata() public {
        uint256 tokenId = profileSBT.mintProfile(user1, METADATA_CID);

        vm.prank(user1);
        profileSBT.updateMetadata(tokenId, "");

        assertEq(profileSBT.tokenURI(tokenId), "");
    }

    // ============ Sequential Minting Tests ============

    function testSequentialTokenIds() public {
        uint256 token1 = profileSBT.mintProfile(user1, METADATA_CID);
        address user3 = address(4);
        uint256 token2 = profileSBT.mintProfile(user2, METADATA_CID);
        uint256 token3 = profileSBT.mintProfile(user3, METADATA_CID);

        assertEq(token1, 1);
        assertEq(token2, 2);
        assertEq(token3, 3);
    }
}
