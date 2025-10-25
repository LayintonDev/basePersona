"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { OnchainKitProvider } from "@coinbase/onchainkit";
import { baseSepolia } from "wagmi/chains";
import { config } from "../wagmi.config";
import { createAppKit } from "@reown/appkit";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import "@coinbase/onchainkit/styles.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: true,
      refetchOnMount: true,
      refetchOnReconnect: true,
      staleTime: 5000, // 5 seconds
    },
  },
});

// Reown AppKit configuration
const projectId = process.env.NEXT_PUBLIC_REOWN_PROJECT_ID || "";

const metadata = {
  name: "BasePersona",
  description: "Decentralized identity and reputation layer for Base",
  url: "https://basepersona.xyz",
  icons: ["https://basepersona.xyz/icon.png"],
};

// Initialize Reown AppKit only on client-side
if (typeof window !== "undefined" && projectId) {
  createAppKit({
    adapters: [
      new WagmiAdapter({
        networks: [baseSepolia],
        projectId,
      }),
    ],
    projectId,
    networks: [baseSepolia],
    metadata,
    features: {
      analytics: true,
      email: false, // Disable email login for now
      socials: false, // Disable social logins
      emailShowWallets: true,
    },
    themeMode: "light",
    themeVariables: {
      "--w3m-accent": "#0052FF", // Base blue
      "--w3m-border-radius-master": "4px",
    },
  });
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <OnchainKitProvider
          apiKey={process.env.NEXT_PUBLIC_ONCHAINKIT_API_KEY}
          chain={baseSepolia}
        >
          {children}
        </OnchainKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
