"use client";

import { useAccount, useDisconnect, useConnect } from "wagmi";
import { Button } from "@/components/ui/button";
import { Wallet, LogOut, Copy, ExternalLink } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useState } from "react";

export function WalletButton() {
  const { address, isConnected, chain } = useAccount();
  const { disconnect } = useDisconnect();
  const { connectors, connect } = useConnect();
  const [showWalletModal, setShowWalletModal] = useState(false);

  const handleConnect = (connector: any) => {
    try {
      connect({ connector });
      setShowWalletModal(false);
    } catch (error) {
      toast.error("Failed to connect wallet");
      console.error(error);
    }
  };

  const getConnectorIcon = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes("coinbase")) return "🔵";
    if (lowerName.includes("metamask")) return "🦊";
    if (lowerName.includes("wallet")) return "🔗";
    if (lowerName.includes("injected")) return "💉";
    return "🔌";
  };

  const handleDisconnect = () => {
    disconnect();
    toast.success("Wallet disconnected");
  };

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      toast.success("Address copied to clipboard");
    }
  };

  const viewOnExplorer = () => {
    if (address && chain) {
      const explorerUrl =
        chain.id === 84532
          ? `https://sepolia.basescan.org/address/${address}`
          : `https://basescan.org/address/${address}`;
      window.open(explorerUrl, "_blank");
    }
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  if (!isConnected || !address) {
    return (
      <>
        <Button onClick={() => setShowWalletModal(true)} className="gap-2">
          <Wallet className="h-4 w-4" />
          Connect Wallet
        </Button>

        <Dialog open={showWalletModal} onOpenChange={setShowWalletModal}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Connect Wallet</DialogTitle>
              <DialogDescription>
                Choose a wallet to connect to BasePersona
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-3 py-4">
              {connectors.map((connector) => (
                <Button
                  key={connector.id}
                  onClick={() => handleConnect(connector)}
                  variant="outline"
                  className="w-full justify-start gap-3 h-auto py-4"
                >
                  <span className="text-2xl">
                    {getConnectorIcon(connector.name)}
                  </span>
                  <div className="flex flex-col items-start">
                    <span className="font-semibold">{connector.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {connector.id === "coinbaseWalletSDK"
                        ? "Gasless with Smart Wallet"
                        : "Gasless with Relayer Service"}
                    </span>
                  </div>
                </Button>
              ))}
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Wallet className="h-4 w-4" />
          {formatAddress(address)}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">Connected Wallet</p>
            <p className="text-xs text-muted-foreground">
              {chain?.name || "Unknown Network"}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={copyAddress} className="gap-2">
          <Copy className="h-4 w-4" />
          Copy Address
        </DropdownMenuItem>
        <DropdownMenuItem onClick={viewOnExplorer} className="gap-2">
          <ExternalLink className="h-4 w-4" />
          View on Explorer
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleDisconnect}
          className="gap-2 text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Disconnect
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
