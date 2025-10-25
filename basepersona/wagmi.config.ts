import { http, createConfig } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";
import { coinbaseWallet, walletConnect, injected } from "wagmi/connectors";

// Paymaster configuration for Coinbase Smart Wallets
const paymasterUrl = process.env.NEXT_PUBLIC_PAYMASTER_BUNDLER_URL;

export const config = createConfig({
  chains: [baseSepolia, base], // Support both testnet and mainnet
  connectors: [
    // Coinbase Smart Wallet (primary for Base)
    coinbaseWallet({
      appName: "BasePersona",
      preference: "smartWalletOnly", // Gasless transactions via Smart Wallet
    }),
    // WalletConnect (MetaMask, Trust Wallet, etc.)
    walletConnect({
      projectId: process.env.NEXT_PUBLIC_REOWN_PROJECT_ID || "",
      metadata: {
        name: "BasePersona",
        description: "Decentralized identity and reputation layer for Base",
        url: "https://basepersona.xyz",
        icons: ["https://basepersona.xyz/icon.png"],
      },
      showQrModal: true,
    }),
    // Injected wallets (MetaMask, Rabby, etc.)
    injected({
      target: "metaMask",
    }),
  ],
  ssr: true,
  transports: {
    [baseSepolia.id]: http(paymasterUrl || undefined),
    [base.id]: http(),
  },
});

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}
