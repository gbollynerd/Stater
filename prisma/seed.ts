import { PrismaClient, WalletOwnerType, LedgerDirection, TxnType, TxnStatus, PayPointType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const naira = (n: number) => BigInt(Math.round(n * 100)); // -> kobo
const feeFor = (intended: bigint) => (intended * 15n) / 1000n; // 1.5%
const ref = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;

async function main() {
  console.log("Seeding Stater…");

  // Clean (order matters for FKs)
  await prisma.ledgerEntry.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.givingRule.deleteMany();
  await prisma.paymentMethod.deleteMany();
  await prisma.bankAccount.deleteMany();
  await prisma.payout.deleteMany();
  await prisma.project.deleteMany();
  await prisma.payPoint.deleteMany();
  await prisma.wallet.deleteMany();
  await prisma.memberProfile.deleteMany();
  await prisma.user.updateMany({ data: { homeChurchId: null } });
  await prisma.church.deleteMany();
  await prisma.user.deleteMany();

  const pwd = await bcrypt.hash("password123", 10);

  // Platform fee wallet (singleton)
  const platformWallet = await prisma.wallet.create({
    data: { ownerType: WalletOwnerType.PLATFORM, currency: "NGN" },
  });

  // --- Church owner + church ---
  const churchOwner = await prisma.user.create({
    data: { email: "grace@stater.app", name: "Pastor Emeka", passwordHash: pwd, role: "CHURCH" },
  });

  const church = await prisma.church.create({
    data: {
      name: "Grace Chapel International",
      tagline: "A home for every believer",
      watchword: "The Year of Overflow",
      denomination: "Pentecostal",
      city: "Lagos",
      colorSeed: "brand",
      email: "office@gracechapel.org",
      phone: "+234 801 234 5678",
      address: "12 Adeola Odeku St, Victoria Island, Lagos",
      website: "https://gracechapel.org",
      yearFounded: 1998,
      cacNumber: "RC-482910",
      tin: "TIN-2093847561",
      ownerUserId: churchOwner.id,
    },
  });

  const churchWallet = await prisma.wallet.create({
    data: { ownerType: WalletOwnerType.CHURCH, churchId: church.id, currency: "NGN" },
  });

  await prisma.payPoint.createMany({
    data: [
      { churchId: church.id, type: PayPointType.TITHE, slug: `tithe-${church.id.slice(-6)}`, note: "Give your tithe" },
      { churchId: church.id, type: PayPointType.OFFERING, slug: `offering-${church.id.slice(-6)}`, note: "Give an offering" },
    ],
  });

  const buildFund = await prisma.project.create({
    data: {
      churchId: church.id,
      title: "New Auditorium Building",
      description: "Help us complete the 2,000-seat auditorium for our growing congregation.",
      category: "Building",
      goalAmount: naira(50_000_000),
      colorSeed: "brand",
    },
  });
  const missions = await prisma.project.create({
    data: {
      churchId: church.id,
      title: "Northern Missions Outreach",
      description: "Support missionaries planting churches in underserved communities.",
      category: "Missions",
      goalAmount: naira(8_000_000),
      colorSeed: "coin",
    },
  });

  // --- Member ---
  const member = await prisma.user.create({
    data: {
      email: "member@stater.app",
      name: "Ada Obi",
      passwordHash: pwd,
      role: "MEMBER",
      homeChurchId: church.id,
      onboardingComplete: true,
      preferredCurrency: "NGN",
      profile: {
        create: {
          phone: "+234 802 000 1111",
          gender: "FEMALE",
          maritalStatus: "SINGLE",
          occupation: "Product Designer",
          country: "Nigeria",
          region: "Lagos",
          city: "Lagos",
          religion: "Christianity",
          denomination: "Pentecostal",
          churchRole: "Choir",
          givingStyle: "PLANNER",
          causes: ["Building", "Missions", "Youth"],
        },
      },
    },
  });
  const memberWallet = await prisma.wallet.create({
    data: { ownerType: WalletOwnerType.USER, userId: member.id, currency: "NGN" },
  });
  const memberCard = await prisma.paymentMethod.create({
    data: { userId: member.id, brand: "Visa", last4: "4242", expMonth: 8, expYear: 29, isDefault: true },
  });
  await prisma.bankAccount.create({
    data: { userId: member.id, bankName: "GTBank", accountName: "Ada Obi", accountNumber: "0123456789", isDefault: true },
  });

  // Helper: post a balanced double-entry transaction
  async function give(opts: {
    type: TxnType;
    intended: bigint;
    project?: string;
    payPointType?: PayPointType;
  }) {
    const fee = feeFor(opts.intended);
    const gross = opts.intended + fee;
    const txn = await prisma.transaction.create({
      data: {
        type: opts.type,
        status: TxnStatus.SUCCESS,
        currency: "NGN",
        grossAmount: gross,
        intendedAmount: opts.intended,
        feeAmount: fee,
        initiatorId: member.id,
        churchId: church.id,
        projectId: opts.project,
        payPointType: opts.payPointType,
        reference: ref(opts.type.toLowerCase()),
      },
    });
    await prisma.ledgerEntry.createMany({
      data: [
        { transactionId: txn.id, walletId: memberWallet.id, direction: LedgerDirection.DEBIT, amount: gross },
        { transactionId: txn.id, walletId: churchWallet.id, direction: LedgerDirection.CREDIT, amount: opts.intended },
        { transactionId: txn.id, walletId: platformWallet.id, direction: LedgerDirection.CREDIT, amount: fee },
      ],
    });
  }

  // Fund the member wallet (deposit: single-sided credit from external rails)
  async function fund(amount: bigint) {
    const txn = await prisma.transaction.create({
      data: {
        type: TxnType.DEPOSIT,
        status: TxnStatus.SUCCESS,
        currency: "NGN",
        grossAmount: amount,
        intendedAmount: amount,
        feeAmount: 0n,
        initiatorId: member.id,
        reference: ref("deposit"),
      },
    });
    await prisma.ledgerEntry.create({
      data: { transactionId: txn.id, walletId: memberWallet.id, direction: LedgerDirection.CREDIT, amount },
    });
  }

  await fund(naira(200_000));
  await give({ type: TxnType.TITHE, intended: naira(50_000), payPointType: PayPointType.TITHE });
  await give({ type: TxnType.OFFERING, intended: naira(10_000), payPointType: PayPointType.OFFERING });
  await give({ type: TxnType.PROJECT_DONATION, intended: naira(25_000), project: buildFund.id });

  // A monthly automatic tithe from the wallet
  const nextRun = new Date();
  nextRun.setMonth(nextRun.getMonth() + 1, 1);
  await prisma.givingRule.create({
    data: {
      userId: member.id,
      churchId: church.id,
      type: "TITHE",
      amount: naira(50_000),
      interval: "MONTHLY",
      dayOfInterval: 1,
      fundingSource: "WALLET",
      notifyOnCharge: true,
      status: "ACTIVE",
      nextRunAt: nextRun,
    },
  });

  // A second (anonymous-ish) member for realism on the church dashboard
  const member2 = await prisma.user.create({
    data: { email: "john@stater.app", name: "John Bassey", passwordHash: pwd, role: "MEMBER", homeChurchId: church.id, onboardingComplete: true },
  });
  const member2Wallet = await prisma.wallet.create({
    data: { ownerType: WalletOwnerType.USER, userId: member2.id, currency: "NGN" },
  });
  // fund + give for member2
  {
    const dep = await prisma.transaction.create({
      data: { type: TxnType.DEPOSIT, status: TxnStatus.SUCCESS, grossAmount: naira(100_000), intendedAmount: naira(100_000), initiatorId: member2.id, reference: ref("deposit") },
    });
    await prisma.ledgerEntry.create({ data: { transactionId: dep.id, walletId: member2Wallet.id, direction: LedgerDirection.CREDIT, amount: naira(100_000) } });

    const intended = naira(40_000);
    const fee = feeFor(intended);
    const txn = await prisma.transaction.create({
      data: { type: TxnType.PROJECT_DONATION, status: TxnStatus.SUCCESS, grossAmount: intended + fee, intendedAmount: intended, feeAmount: fee, initiatorId: member2.id, churchId: church.id, projectId: missions.id, reference: ref("project") },
    });
    await prisma.ledgerEntry.createMany({
      data: [
        { transactionId: txn.id, walletId: member2Wallet.id, direction: LedgerDirection.DEBIT, amount: intended + fee },
        { transactionId: txn.id, walletId: churchWallet.id, direction: LedgerDirection.CREDIT, amount: intended },
        { transactionId: txn.id, walletId: platformWallet.id, direction: LedgerDirection.CREDIT, amount: fee },
      ],
    });
  }

  console.log("\nSeed complete. Demo logins (password: password123):");
  console.log("  Member:  member@stater.app");
  console.log("  Church:  grace@stater.app");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
