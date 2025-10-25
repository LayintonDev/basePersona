# 🚀 Quick Start - BasePersona Frontend

**Last Updated**: October 22, 2025  
**Sprint**: 3A Complete - Wallet Integration & Core UI  
**Server**: http://localhost:3001

---

## ⚡ Get Started in 3 Steps

### 1. Get Your Reown Project ID

The wallet connection requires a Reown (WalletConnect) Project ID:

1. Visit https://cloud.reown.com
2. Sign up or log in
3. Click "Create New Project"
4. Name it "BasePersona" or similar
5. Copy your **Project ID**

### 2. Update Environment Variables

Open `/basepersona/.env.local` and add your Reown Project ID:

```bash
NEXT_PUBLIC_REOWN_PROJECT_ID=your_project_id_here
```

### 3. Start the App

```bash
cd /home/layintondeveloper/Desktop/basePersona/basepersona
npm run dev
```

Visit: http://localhost:3001

---

## ✅ What Works Right Now

### Landing Page

- ✅ Hero section with gradient
- ✅ 6 feature cards
- ✅ Stats section
- ✅ CTA buttons
- ✅ Fully responsive

### Navigation

- ✅ Desktop menu: Home, Explorer, Dashboard, Docs
- ✅ Mobile hamburger menu
- ✅ Active route highlighting
- ✅ Sticky header with blur

### Wallet Connection

After setting `NEXT_PUBLIC_REOWN_PROJECT_ID`:

- ✅ Connect with MetaMask
- ✅ Connect with Coinbase Wallet
- ✅ Connect with WalletConnect (200+ wallets)
- ✅ Copy address
- ✅ View on BaseScan
- ✅ Disconnect

### Pages

- ✅ **/** - Landing page
- ✅ **/dashboard** - User dashboard (requires wallet)
- ✅ **/explorer** - Discover profiles
- ✅ **/docs** - Documentation

---

## 🎯 Current Sprint: 3A ✅ COMPLETE

**Phase 3 Progress**: 33% (Sprint 3A done)

### Completed ✅

- Multi-wallet integration (Reown AppKit)
- Responsive navigation
- Landing page
- Dashboard, Explorer, Docs pages
- Wallet connect button
- Header + Footer
- Toast notifications

### Next: Sprint 3B (Starting Soon)

- Basename detection & registration
- Profile creation & editing
- REST API integration
- Profile display pages
- Gasless transactions via Relayer

---

## 📚 Key Files

### Configuration

- `wagmi.config.ts` - Wallet configuration
- `app/providers.tsx` - Reown AppKit + OnchainKit setup
- `.env.local` - Environment variables

### Components

- `components/layout/WalletButton.tsx` - Wallet connect UI
- `components/layout/Header.tsx` - Navigation
- `components/layout/Footer.tsx` - Footer

### Pages

- `app/page.tsx` - Landing page
- `app/dashboard/page.tsx` - Dashboard
- `app/explorer/page.tsx` - Explorer
- `app/docs/page.tsx` - Docs

---

## 🔗 Useful Links

- **Frontend**: http://localhost:3001
- **REST API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api-docs
- **Reown Cloud**: https://cloud.reown.com
- **BaseScan (Sepolia)**: https://sepolia.basescan.org

---

## 🆘 Troubleshooting

### Wallet won't connect

- Make sure `NEXT_PUBLIC_REOWN_PROJECT_ID` is set in `.env.local`
- Restart the dev server after changing `.env.local`
- Clear browser cache and reload

### Port 3001 instead of 3000

- Port 3000 is used by the REST API
- Next.js automatically selected 3001
- This is fine! Both can run simultaneously

### Changes not showing

- Next.js uses Turbopack for hot reload
- Check the terminal for any errors
- Hard refresh: Ctrl+Shift+R (Linux) or Cmd+Shift+R (Mac)

---

## 🎉 You're All Set!

Once you add your Reown Project ID, you can:

1. Connect your wallet
2. View the dashboard
3. Explore profiles (empty for now)
4. See the beautiful landing page

**Ready for Sprint 3B?** Let me know and we'll build the profile system next! 🚀
