# Getting Your Alchemy API Key for Base Sepolia

## Quick Setup Guide (2 minutes)

### Step 1: Sign Up for Alchemy

1. **Visit**: https://www.alchemy.com/
2. **Click**: "Get started for free" or "Sign up"
3. **Create account** with:
   - Email address
   - Or sign up with Google/GitHub

### Step 2: Create a New App

Once logged in:

1. **Click**: "Create new app" (or "Apps" → "+ Create new app")
2. **Fill in details**:
   - **Name**: `BasePersona Indexer`
   - **Description**: `Event indexer for BasePersona platform`
   - **Chain**: Select **"Base"**
   - **Network**: Select **"Base Sepolia"** (testnet)
3. **Click**: "Create app"

### Step 3: Get Your WebSocket URL

1. **Click** on your newly created app
2. Find the **"API Key"** section
3. **Copy** the WebSocket URL - it will look like:
   ```
   wss://base-sepolia.g.alchemy.com/v2/YOUR_API_KEY_HERE
   ```

### Step 4: Update Your .env File

Replace the BASE_WS_URL in your `.env` file:

```bash
BASE_WS_URL=wss://base-sepolia.g.alchemy.com/v2/YOUR_ACTUAL_API_KEY
```

**That's it!** The indexer will auto-reload and connect.

---

## Alternative: Use My Guide

If you prefer, I can open the Alchemy website for you. Just let me know when you:

1. ✅ Have created your account
2. ✅ Have created a Base Sepolia app
3. ✅ Have copied the WebSocket URL

Then paste the WebSocket URL here and I'll update your `.env` file automatically.

---

## Free Tier Limits

Alchemy's free tier includes:

- **300M compute units/month** (plenty for development)
- **WebSocket connections**: Unlimited
- **Rate limits**: Very generous
- **No credit card required**

Perfect for our indexer! 🚀

---

## Once You Have the URL

Just paste it here in the format:

```
wss://base-sepolia.g.alchemy.com/v2/YOUR_KEY
```

And I'll update the config and restart the indexer for you!
