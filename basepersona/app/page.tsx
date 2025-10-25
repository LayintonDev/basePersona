import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  Shield,
  Zap,
  Users,
  TrendingUp,
  Award,
  Wallet,
} from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-cyan-50 to-background dark:from-blue-950/20 dark:via-cyan-950/20 dark:to-background" />
        <div className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-4">
              Built on Base
            </Badge>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              Your Onchain Identity on Base
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Build your decentralized persona, earn reputation badges, and
              establish trust in the Base ecosystem. One identity, infinite
              possibilities.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button size="lg" asChild>
                <Link href="/dashboard">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/explorer">Explore Profiles</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need for onchain identity
            </h2>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              BasePersona brings together all the tools you need to build,
              manage, and grow your onchain reputation.
            </p>
          </div>

          <div className="mx-auto mt-16 max-w-7xl">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {/* Feature 1: Basename Integration */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-blue-100 dark:bg-blue-900/20 p-2">
                      <Wallet className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                  <CardTitle className="mt-4">Basename Integration</CardTitle>
                  <CardDescription>
                    Claim your .base.eth name and make it your onchain identity.
                    Simple, memorable, and yours forever.
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Feature 2: Reputation System */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-cyan-100 dark:bg-cyan-900/20 p-2">
                      <Shield className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
                    </div>
                  </div>
                  <CardTitle className="mt-4">Reputation Badges</CardTitle>
                  <CardDescription>
                    Earn verifiable badges and build trust through onchain
                    actions. Your reputation follows you everywhere.
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Feature 3: Gasless Transactions */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-green-100 dark:bg-green-900/20 p-2">
                      <Zap className="h-6 w-6 text-green-600 dark:text-green-400" />
                    </div>
                  </div>
                  <CardTitle className="mt-4">Gasless Actions</CardTitle>
                  <CardDescription>
                    Get started with zero gas fees. We sponsor your first
                    transactions so you can focus on building your persona.
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Feature 4: Social Graph */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-purple-100 dark:bg-purple-900/20 p-2">
                      <Users className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    </div>
                  </div>
                  <CardTitle className="mt-4">Social Graph</CardTitle>
                  <CardDescription>
                    Connect with other Base users, tip creators, and build your
                    onchain social network.
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Feature 5: Tipping System */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-orange-100 dark:bg-orange-900/20 p-2">
                      <TrendingUp className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                    </div>
                  </div>
                  <CardTitle className="mt-4">Tip & Reward</CardTitle>
                  <CardDescription>
                    Send tips to users you appreciate. Every tip increases their
                    reputation and strengthens the community.
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Feature 6: Developer SDK */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-pink-100 dark:bg-pink-900/20 p-2">
                      <Award className="h-6 w-6 text-pink-600 dark:text-pink-400" />
                    </div>
                  </div>
                  <CardTitle className="mt-4">Developer SDK</CardTitle>
                  <CardDescription>
                    Integrate BasePersona into your app with our TypeScript SDK.
                    "Sign in with BasePersona" in minutes.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-muted/50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Growing every day
            </h2>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Join thousands of users building their onchain identity on Base.
            </p>
          </div>
          <dl className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-x-8 gap-y-10 text-center sm:grid-cols-2 lg:grid-cols-4 lg:max-w-none">
            <div className="flex flex-col gap-y-3">
              <dt className="text-sm leading-6 text-muted-foreground">
                Total Personas
              </dt>
              <dd className="order-first text-3xl font-semibold tracking-tight">
                1,234
              </dd>
            </div>
            <div className="flex flex-col gap-y-3">
              <dt className="text-sm leading-6 text-muted-foreground">
                Badges Earned
              </dt>
              <dd className="order-first text-3xl font-semibold tracking-tight">
                5,678
              </dd>
            </div>
            <div className="flex flex-col gap-y-3">
              <dt className="text-sm leading-6 text-muted-foreground">
                Tips Sent
              </dt>
              <dd className="order-first text-3xl font-semibold tracking-tight">
                $12.4K
              </dd>
            </div>
            <div className="flex flex-col gap-y-3">
              <dt className="text-sm leading-6 text-muted-foreground">
                Integrations
              </dt>
              <dd className="order-first text-3xl font-semibold tracking-tight">
                42
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Ready to build your onchain persona?
            </h2>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Get started in seconds. No gas fees, no complexity. Just connect
              your wallet and claim your identity.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Button size="lg" asChild>
                <Link href="/dashboard">
                  Launch App
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/docs">Read Docs</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
