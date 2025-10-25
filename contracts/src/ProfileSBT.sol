// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { ERC721 } from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import { Ownable } from "@openzeppelin/contracts/access/Ownable.sol";
import { Strings } from "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title ProfileSBT
 * @notice Non-transferable Soulbound Token (SBT) representing user profiles
 * @dev Implements ERC-5192 locked token standard
 */
contract ProfileSBT is ERC721, Ownable {
    using Strings for uint256;

    // State variables
    uint256 private _nextTokenId;
    mapping(address => uint256) private _ownerToTokenId;
    mapping(uint256 => string) private _tokenMetadata;
    mapping(uint256 => bool) private _locked; // ERC-5192

    // Events
    event ProfileMinted(address indexed owner, uint256 indexed tokenId, string metadataCID);
    event MetadataUpdated(uint256 indexed tokenId, string metadataCID);
    event Locked(uint256 indexed tokenId); // ERC-5192

    // Errors
    error ProfileAlreadyExists();
    error TokenIsLocked();
    error NotTokenOwner();
    error NoProfileExists();

    constructor() ERC721("BasePersona Profile", "BPPROFILE") Ownable(msg.sender) { }

    /**
     * @notice Mint a new profile SBT
     * @param to The address to mint the profile to
     * @param metadataCID IPFS CID for profile metadata
     * @return tokenId The ID of the newly minted token
     */
    function mintProfile(address to, string calldata metadataCID) external returns (uint256) {
        // Check if address already has a profile
        if (_ownerToTokenId[to] != 0 || (balanceOf(to) > 0)) {
            revert ProfileAlreadyExists();
        }

        uint256 tokenId = ++_nextTokenId;

        _safeMint(to, tokenId);
        _ownerToTokenId[to] = tokenId;
        _tokenMetadata[tokenId] = metadataCID;
        _locked[tokenId] = true; // Lock immediately upon minting

        emit ProfileMinted(to, tokenId, metadataCID);
        emit Locked(tokenId);

        return tokenId;
    }

    /**
     * @notice Update metadata for a profile token
     * @param tokenId The token ID to update
     * @param metadataCID New IPFS CID for profile metadata
     */
    function updateMetadata(uint256 tokenId, string calldata metadataCID) external {
        if (ownerOf(tokenId) != msg.sender) {
            revert NotTokenOwner();
        }

        _tokenMetadata[tokenId] = metadataCID;
        emit MetadataUpdated(tokenId, metadataCID);
    }

    /**
     * @notice Get token metadata URI
     * @param tokenId The token ID
     * @return The metadata URI (IPFS link)
     */
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);

        string memory metadataCID = _tokenMetadata[tokenId];
        if (bytes(metadataCID).length == 0) {
            return "";
        }

        return string(abi.encodePacked("ipfs://", metadataCID));
    }

    /**
     * @notice Check if an address has a profile
     * @param user The address to check
     * @return True if the address has a profile
     */
    function hasProfile(address user) external view returns (bool) {
        return balanceOf(user) > 0;
    }

    /**
     * @notice Get the token ID owned by an address
     * @param owner The address to look up
     * @return The token ID owned by the address
     */
    function tokenOfOwner(address owner) external view returns (uint256) {
        uint256 tokenId = _ownerToTokenId[owner];
        if (tokenId == 0) {
            revert NoProfileExists();
        }
        return tokenId;
    }

    /**
     * @notice Check if a token is locked (non-transferable)
     * @param tokenId The token ID to check
     * @return True if locked (always true for SBTs)
     */
    function locked(uint256 tokenId) external view returns (bool) {
        _requireOwned(tokenId);
        return _locked[tokenId];
    }

    // Override transfer functions to make tokens non-transferable

    /**
     * @dev Override transferFrom to prevent transfers
     */
    function transferFrom(address, /*from*/ address, /*to*/ uint256 /*tokenId*/ )
        public
        pure
        override
    {
        revert TokenIsLocked();
    }

    /**
     * @dev Override safeTransferFrom to prevent transfers
     */
    function safeTransferFrom(
        address, /*from*/
        address, /*to*/
        uint256, /*tokenId*/
        bytes memory /*data*/
    ) public pure override {
        revert TokenIsLocked();
    }

    /**
     * @dev Override approve to prevent approvals
     */
    function approve(address, /*to*/ uint256 /*tokenId*/ ) public pure override {
        revert TokenIsLocked();
    }

    /**
     * @dev Override setApprovalForAll to prevent approvals
     */
    function setApprovalForAll(address, /*operator*/ bool /*approved*/ ) public pure override {
        revert TokenIsLocked();
    }

    /**
     * @notice Get the total number of profiles minted
     * @return The total supply
     */
    function totalSupply() external view returns (uint256) {
        return _nextTokenId;
    }

    /**
     * @dev ERC-165 support for ERC-5192
     */
    function supportsInterface(bytes4 interfaceId) public view override returns (bool) {
        return interfaceId == 0xb45a3c0e // ERC-5192 interface ID
            || super.supportsInterface(interfaceId);
    }
}
