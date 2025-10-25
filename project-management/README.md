# BasePersona Project Management

This directory contains all sprint planning and phase documentation for the BasePersona project.

## 📁 Contents

### Planning Documents

- **[SPRINT_PLAN.md](./SPRINT_PLAN.md)** - Complete 21-day sprint plan with timeline, milestones, and success criteria

### Phase Documentation

- **[PHASE_0_FOUNDATION.md](./PHASE_0_FOUNDATION.md)** - Days 0-2: Project setup, infrastructure, and environment configuration
- **[PHASE_1_SMART_CONTRACTS.md](./PHASE_1_SMART_CONTRACTS.md)** - Days 3-7: Smart contract development, testing, and deployment
- **[PHASE_2_BACKEND_INFRASTRUCTURE.md](./PHASE_2_BACKEND_INFRASTRUCTURE.md)** - Days 8-12: Indexer, relayer, and API services
- **[PHASE_3_FRONTEND_DEVELOPMENT.md](./PHASE_3_FRONTEND_DEVELOPMENT.md)** - Days 13-17: Next.js app with wallet integration and UI
- **[PHASE_4_SDK_AND_INTEGRATION.md](./PHASE_4_SDK_AND_INTEGRATION.md)** - Days 18-19: Developer SDK and third-party integrations
- **[PHASE_5_TESTING_AND_LAUNCH.md](./PHASE_5_TESTING_AND_LAUNCH.md)** - Days 20-21: Testing, deployment, and launch preparation

---

## 🗓️ Project Timeline

**Start Date**: October 8, 2025  
**Target Launch**: October 29, 2025  
**Duration**: 21 days (3 weeks)

```
Week 1: Foundation & Smart Contracts (Phases 0-1)
Week 2: Backend Infrastructure (Phase 2)
Week 3: Frontend, SDK & Launch (Phases 3-5)
```

---

## 📊 Progress Tracking

Use this section to track overall project progress:

| Phase                    | Status         | Start Date | End Date | Owner         |
| ------------------------ | -------------- | ---------- | -------- | ------------- |
| Phase 0: Foundation      | � Complete     | Oct 8      | Oct 8    | Full Team     |
| Phase 1: Smart Contracts | 🟡 In Progress | Oct 8      | Oct 8    | Contract Team |
| Phase 2: Backend         | ⚪ Not Started | Oct 15     | Oct 19   | Backend Team  |
| Phase 3: Frontend        | ⚪ Not Started | Oct 20     | Oct 24   | Frontend Team |
| Phase 4: SDK             | ⚪ Not Started | Oct 25     | Oct 26   | Full Team     |
| Phase 5: Launch          | ⚪ Not Started | Oct 27     | Oct 28   | Full Team     |

**Legend**: ⚪ Not Started | 🟡 In Progress | 🟢 Complete | 🔴 Blocked

---

## 🎯 Key Milestones

- [ ] **Milestone 1** (Day 7): Smart contracts deployed to Base testnet
- [ ] **Milestone 2** (Day 12): Backend services operational
- [ ] **Milestone 3** (Day 17): Frontend MVP functional
- [ ] **Milestone 4** (Day 19): SDK published to NPM
- [ ] **Milestone 5** (Day 21): 🚀 Production launch

---

## 📝 How to Use These Documents

### For Project Managers

1. Review [SPRINT_PLAN.md](./SPRINT_PLAN.md) for high-level overview
2. Track progress using the table above
3. Update phase status as work progresses
4. Identify blockers early and escalate

### For Developers

1. Read your assigned phase document (e.g., PHASE_1 for contract devs)
2. Follow the deliverables checklist
3. Check off items as completed
4. Update the phase document with actual progress
5. Note any deviations or issues

### Daily Standups

Use this structure:

- **Yesterday**: What phase/tasks completed
- **Today**: What phase/tasks in progress
- **Blockers**: What's preventing progress

---

## 🚨 Critical Dependencies

```
Phase 0 (Setup)
    ↓ [BLOCKS EVERYTHING]
Phase 1 (Contracts)
    ↓ [BLOCKS Backend & Frontend]
Phase 2 (Backend)
    ↓ [BLOCKS Frontend & SDK]
Phase 3 (Frontend) + Phase 2 (Backend)
    ↓ [BLOCKS SDK]
Phase 4 (SDK)
    ↓
Phase 5 (Launch)
```

**⚠️ Important**: Phase 1 (Smart Contracts) must be fully complete before starting Phase 2 or 3.

---

## 📞 Team Contacts

| Role                | Name   | Contact         |
| ------------------- | ------ | --------------- |
| Project Manager     | [Name] | [Email/Discord] |
| Smart Contract Lead | [Name] | [Email/Discord] |
| Backend Lead        | [Name] | [Email/Discord] |
| Frontend Lead       | [Name] | [Email/Discord] |
| DevOps              | [Name] | [Email/Discord] |

---

## 🔗 Important Links

### Development

- **GitHub Repo**: [Add URL]
- **Figma Designs**: [Add URL]
- **Project Board**: [Add URL]

### Infrastructure

- **Supabase Dashboard**: [Add URL]
- **Vercel Dashboard**: [Add URL]
- **Base Testnet Explorer**: https://sepolia.basescan.org/

### Documentation

- **Architecture**: [../BasePersona_Technical_Architecture_README.md](../BasePersona_Technical_Architecture_README.md)
- **PRD**: [../prd.md](../prd.md)

### Monitoring (Post-deployment)

- **Sentry**: [Add URL]
- **Uptime Robot**: [Add URL]
- **Analytics**: [Add URL]

---

## 🛠️ Quick Commands

### Smart Contracts

```bash
cd contracts
forge build
forge test
forge script script/Deploy.s.sol --rpc-url $BASE_TESTNET_RPC_URL --broadcast
```

### Frontend

```bash
cd basepersona
npm run dev
npm run build
vercel deploy
```

### Backend Services

```bash
# Indexer
cd indexer && npm run dev

# Relayer
cd relayer && npm run dev

# API
cd api && npm run dev
```

### SDK

```bash
cd sdk
npm run build
npm test
npm publish
```

---

## 📋 Meeting Schedule

### Daily Standups

- **Time**: 9:00 AM
- **Duration**: 15 minutes
- **Format**: Async (Slack/Discord) or Sync (video call)

### Sprint Reviews

- **End of Phase 1** (Oct 14): Demo smart contracts
- **End of Phase 2** (Oct 19): Demo backend services
- **End of Phase 3** (Oct 24): Demo frontend MVP
- **End of Phase 5** (Oct 28): Final launch review

### Weekly Sync

- **Time**: Fridays 3:00 PM
- **Duration**: 30 minutes
- **Agenda**: Progress review, blockers, next week planning

---

## 📚 Additional Resources

### Learning Resources

- [Base Documentation](https://docs.base.org/)
- [Basename Documentation](https://docs.base.org/base-names/)
- [Foundry Book](https://book.getfoundry.sh/)
- [Wagmi Documentation](https://wagmi.sh/)
- [Viem Documentation](https://viem.sh/)

### Code Examples

- [Base Starter Templates](https://github.com/base-org)
- [Wagmi Examples](https://wagmi.sh/examples)
- [Next.js Examples](https://github.com/vercel/next.js/tree/canary/examples)

---

## 🐛 Issue Tracking

Use GitHub Issues with these labels:

- `P0-critical` - Blocking issues
- `P1-high` - Important but not blocking
- `P2-medium` - Should fix before launch
- `P3-low` - Nice to have

### Bug Template

```markdown
**Priority**: P0/P1/P2/P3
**Phase**: Phase 1/2/3/4/5
**Component**: Contracts/Backend/Frontend/SDK

**Description**:
[What's wrong]

**Steps to Reproduce**:

1.
2.

**Expected**: [What should happen]
**Actual**: [What actually happens]
```

---

## 🎉 Launch Checklist

Before submitting to Base Hackathon:

- [ ] All contracts deployed and verified
- [ ] Backend services running in production
- [ ] Frontend deployed with custom domain
- [ ] SDK published to NPM
- [ ] Demo video recorded
- [ ] README.md complete with screenshots
- [ ] All documentation finalized
- [ ] Security checklist passed
- [ ] Performance benchmarks met
- [ ] Cross-browser testing complete

---

## 📄 License

This project is licensed under the MIT License.

---

## 🤝 Contributing

For team members: See individual phase documents for contribution guidelines.

For external contributors: Contributions welcome post-hackathon! Please open an issue first.

---

**Last Updated**: October 8, 2025  
**Version**: 1.0  
**Status**: Active Development
