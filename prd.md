## 🚀 **BasePersona MVP Features (Refined for Base Hackathon)**

### **🎯 Core Objective**

Build the first **Basename-powered identity and reputation layer** on Base — giving every user a human-readable, verifiable, and reputation-backed persona that enhances trust, discovery, and social interaction across the onchain ecosystem.

---

### **1. Basename Integration (Mandatory)**

**Goal:** Make Basename the foundation of every user’s Persona.

**Key Features:**

- Detect if a connected wallet already owns a Basename.
- If none exists, allow seamless **Basename registration** directly within BasePersona.
- Support gasless or sponsored registration for frictionless onboarding.
- Auto-generate temporary subnames (e.g. `0xabc123.basepersona.base`) until a full Basename is registered.
- Display linked Basename prominently in the user’s Persona profile.

**Value:**
Ensures every BasePersona profile is tied to a **unique, onchain, and Base-native identity**, fulfilling the hackathon’s identity integration criterion.

---

### **2. Persona Profile Creation**

**Goal:** Transform wallet addresses into rich, human-like onchain identities.

**Key Features:**

- Aggregate wallet data (activity, NFTs, DeFi, POAPs, DAOs).
- Generate a **dynamic Persona Profile** stored onchain or via decentralized storage (Ceramic/IPFS).
- Include social-style bio and AI-generated “Persona Summary” to humanize onchain activity.
- Visually display reputation badges, credentials, and connected social proofs.

**Value:**
Makes every wallet more expressive and discoverable — users can showcase who they are and what they’ve done onchain.

---

### **3. Reputation Badge System (Mandatory)**

**Goal:** Introduce a **trust and reputation layer** to Base identity.

**Key Features:**

- Compute a **Reputation Score** based on onchain factors:

  - Wallet activity frequency
  - Onchain asset diversity
  - Transaction history (non-spam)
  - Verified credentials or POAPs
  - DAO participation

- Display badges based on score tiers:

  - 🥉 **Bronze** – New Persona
  - 🥈 **Silver** – Active Persona
  - 🥇 **Gold** – Verified Persona
  - 💎 **Diamond** – Highly Trusted Persona

- Integrate with BaseGraph for relationship-weighted reputation (trust networks).

**Value:**
Adds **social trust and accountability** to Base users — improving safety in trading, messaging, and collaboration across dApps.

---

### **4. BaseGraph (Social & Activity Layer)**

**Goal:** Map relationships between Personas to reveal trust and collaboration patterns.

**Key Features:**

- Graph of user-to-user interactions, DAO memberships, shared NFTs, or transaction links.
- Discover mutuals (“You and Layinton are both in BaseDAO”).
- Enable devs to query social and activity data via GraphQL API.

**Value:**
Builds the foundation for **reputation-aware apps** — social dApps, marketplaces, and DeFi tools can use this to improve matching and reduce scams.

---

### **5. Developer SDK & API Integration**

**Goal:** Enable other Base apps to plug into the Persona and reputation system.

**Key Features:**

- Provide REST/GraphQL APIs to fetch persona data by wallet or Basename.
- Simple SDK for integrating “Sign in with BasePersona.”
- Allow external dApps to display verified badges and trust scores.

**Value:**
Turns BasePersona into a **composable identity protocol**, not just an app — driving ecosystem-wide adoption.

---

### **6. AI-Powered Persona Summary (Optional MVP+ Feature)**

**Goal:** Make identities more human-readable.

**Key Features:**

- AI summarizes wallet history and badges into a readable bio:

  > “Aishat is an early DeFi participant and active BaseDAO contributor with 40+ verified transactions.”

- Stored as part of the Persona metadata for display.

**Value:**
Bridges the gap between technical onchain data and relatable human identity.

---

### **7. Minimal User Dashboard (Frontend MVP)**

**Goal:** Simple and intuitive UI to explore and manage Persona.

**Key Features:**

- Wallet connection & Basename detection screen.
- Persona overview card showing:

  - Basename
  - Reputation Badge
  - AI Persona Summary

- “Claim Basename” flow with guided UI.
- “Share Persona” button to make profiles discoverable.

**Value:**
Provides a visually clean, demo-ready interface for hackathon judges to explore.

---

### 🧩 **MVP Stack Overview**

| Layer               | Tool/Tech                                     |
| ------------------- | --------------------------------------------- |
| Frontend            | Next.js + Wagmi + Viem + TailwindCSS + ShadCN |
| Onchain Interaction | Base RPC + Basename Contracts                 |
| Data Layer          | The Graph / BaseGraph custom indexer          |
| Storage             | Ceramic / IPFS for persona metadata           |
| AI Layer (optional) | OpenAI / LangChain for persona summaries      |
| Backend (if needed) | Supabase / Node.js for caching + scoring      |
| Identity SDK        | BasePersona SDK (for other Base apps)         |

---

### ✅ **MVP Success Criteria**

- Users can **connect a wallet**, **claim or link a Basename**, and **create a Persona Profile**.
- Persona includes **reputation badge**, **onchain data summary**, and **shareable profile link**.
- Developer API available to fetch Persona and Badge info by Basename or wallet address.
- All features are **Base-native** (no external chains, no off-chain-only identity).

---
