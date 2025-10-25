const { ethers } = require('ethers');

const provider = new ethers.JsonRpcProvider('https://sepolia.base.org');
const profileSBTAddress = '0xb12218b2DFBa753Ed73C0d017a59806301dD774a';

const profileSBTABI = [
  "function hasProfile(address user) view returns (bool)",
  "function getMetadata(address user) view returns (string)",
  "function balanceOf(address owner) view returns (uint256)"
];

async function checkProfile(address) {
  const contract = new ethers.Contract(profileSBTAddress, profileSBTABI, provider);
  
  console.log('\n🔍 Checking ProfileSBT for:', address);
  console.log('=' .repeat(60));
  
  try {
    const hasProfile = await contract.hasProfile(address);
    console.log('hasProfile():', hasProfile);
    
    const balance = await contract.balanceOf(address);
    console.log('balanceOf():', balance.toString());
    
    if (hasProfile) {
      const metadata = await contract.getMetadata(address);
      console.log('getMetadata():', metadata || '(empty string)');
    } else {
      console.log('❌ No profile found - user needs to complete onboarding');
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
}

// Replace with your wallet address
const userAddress = process.argv[2];
if (!userAddress) {
  console.error('Usage: node check-profile.js <YOUR_WALLET_ADDRESS>');
  process.exit(1);
}

checkProfile(userAddress);
