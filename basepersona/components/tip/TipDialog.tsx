"use client";

import { useState } from "react";
import { Address } from "viem";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Send, Check, Loader2, ExternalLink } from "lucide-react";
import { useGaslessSendTip } from "@/lib/hooks/useGaslessSendTip";
import { toast } from "sonner";

interface TipDialogProps {
  recipientAddress: Address;
  recipientHandle: string;
  trigger?: React.ReactNode;
}

export function TipDialog({
  recipientAddress,
  recipientHandle,
  trigger,
}: TipDialogProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");

  const {
    sendTip,
    isPending,
    isConfirming,
    isConfirmed,
    error,
    txHash,
    method,
    reset,
  } = useGaslessSendTip();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    try {
      await sendTip(recipientAddress, amount, message);

      if (method === "paymaster") {
        toast.success(
          <div className="flex flex-col gap-2">
            <div className="font-semibold">
              🎉 Tip sent via Coinbase Paymaster!
            </div>
            <div className="text-sm text-muted-foreground">
              {amount} ETH sent to {recipientHandle}
            </div>
            {txHash && (
              <a
                href={`https://sepolia.basescan.org/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-500 hover:underline flex items-center gap-1"
              >
                View on Basescan <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        );
      } else if (method === "relayer") {
        toast.success(
          <div className="flex flex-col gap-2">
            <div className="font-semibold">
              🎉 Tip sent via Relayer Service!
            </div>
            <div className="text-sm text-muted-foreground">
              {amount} ETH sent to {recipientHandle}
            </div>
            {txHash && (
              <a
                href={`https://sepolia.basescan.org/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-500 hover:underline flex items-center gap-1"
              >
                View on Basescan <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        );
      }

      // Reset form and close dialog
      setAmount("");
      setMessage("");
      setTimeout(() => {
        setOpen(false);
        reset();
      }, 2000);
    } catch (err) {
      console.error("Tip failed:", err);
      toast.error(error?.message || "Failed to send tip");
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      // Reset form when closing
      setAmount("");
      setMessage("");
      reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Send className="h-4 w-4 mr-2" />
            Send Tip
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Send Tip to {recipientHandle}</DialogTitle>
          <DialogDescription>
            Send ETH as a tip. This transaction is gasless - you don't need ETH
            for gas fees!
            {method !== "unknown" && (
              <Badge
                variant="outline"
                className="ml-2 bg-green-500/10 text-green-600 border-green-500/20"
              >
                {method === "paymaster"
                  ? "🎯 Coinbase Paymaster"
                  : "🔄 Relayer Service"}
              </Badge>
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Amount Input */}
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (ETH)</Label>
            <Input
              id="amount"
              type="number"
              step="0.0001"
              min="0.0001"
              max="1.0"
              placeholder="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              disabled={isPending || isConfirming || isConfirmed}
              required
            />
            <p className="text-xs text-muted-foreground">
              Min: 0.0001 ETH • Max: 1.0 ETH
            </p>
          </div>

          {/* Message Input */}
          <div className="space-y-2">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              placeholder="Great content! Keep it up 🎉"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={isPending || isConfirming || isConfirmed}
              maxLength={280}
              rows={3}
              required
            />
            <p className="text-xs text-muted-foreground">
              {message.length}/280 characters
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="text-sm text-red-500 bg-red-50 dark:bg-red-950/20 p-3 rounded-md">
              {error.message}
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isPending || isConfirming}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || isConfirming || isConfirmed}
              className="flex-1"
            >
              {isPending || isConfirming ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {isPending ? "Signing..." : "Confirming..."}
                </>
              ) : isConfirmed ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Sent!
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Tip
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
