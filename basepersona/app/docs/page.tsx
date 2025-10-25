import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Book, Code, FileText, Lightbulb } from "lucide-react";
import Link from "next/link";

export default function DocsPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Documentation</h1>
        <p className="text-muted-foreground">
          Learn how to use BasePersona and integrate it into your applications.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Link href="/docs/getting-started">
          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                <CardTitle>Getting Started</CardTitle>
              </div>
              <CardDescription>
                Learn the basics of BasePersona and how to create your first
                profile.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/docs/api">
          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <CardTitle>API Reference</CardTitle>
              </div>
              <CardDescription>
                Complete REST API documentation with examples and response
                schemas.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/docs/sdk">
          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Code className="h-5 w-5 text-primary" />
                <CardTitle>Developer SDK</CardTitle>
              </div>
              <CardDescription>
                TypeScript SDK for easy integration. Add "Sign in with
                BasePersona" to your app.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/docs/contracts">
          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Book className="h-5 w-5 text-primary" />
                <CardTitle>Smart Contracts</CardTitle>
              </div>
              <CardDescription>
                Learn about the on-chain architecture and contract interactions.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </div>
  );
}
