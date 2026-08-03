"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { currencyToKobo } from "@/lib/money";
import { computeNextRun, chargeRule } from "@/lib/recurring";

export type AutoState = { error?: string; ok?: string } | undefined;

const ruleSchema = z.object({
  type: z.enum(["TITHE", "OFFERING"]),
  churchId: z.string().min(1, "Choose a church"),
  amount: z.coerce.number().positive("Enter an amount"),
  interval: z.enum(["WEEKLY", "MONTHLY"]),
  dayOfInterval: z.coerce.number().int().min(1).max(28),
  fundingSource: z.enum(["WALLET", "PAYMENT_METHOD"]),
  paymentMethodId: z.string().optional(),
  notifyOnCharge: z.string().optional(),
});

export async function createRuleAction(_prev: AutoState, formData: FormData): Promise<AutoState> {
  const user = await requireUser();
  const parsed = ruleSchema.safeParse({
    type: formData.get("type"),
    churchId: formData.get("churchId"),
    amount: formData.get("amount"),
    interval: formData.get("interval"),
    dayOfInterval: formData.get("dayOfInterval"),
    fundingSource: formData.get("fundingSource"),
    paymentMethodId: formData.get("paymentMethodId") || undefined,
    notifyOnCharge: formData.get("notifyOnCharge") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  if (d.fundingSource === "PAYMENT_METHOD") {
    if (!d.paymentMethodId) return { error: "Choose a card, or fund from your wallet instead." };
    const pm = await prisma.paymentMethod.findFirst({ where: { id: d.paymentMethodId, userId: user.id } });
    if (!pm) return { error: "That card was not found." };
  }

  const cur = user.preferredCurrency || "NGN";
  await prisma.givingRule.create({
    data: {
      userId: user.id,
      churchId: d.churchId,
      type: d.type,
      // Store in NGN base; the entered amount is in the member's display currency.
      amount: currencyToKobo(d.amount, cur),
      currency: "NGN",
      interval: d.interval,
      dayOfInterval: d.dayOfInterval,
      fundingSource: d.fundingSource,
      paymentMethodId: d.fundingSource === "PAYMENT_METHOD" ? d.paymentMethodId : null,
      notifyOnCharge: d.notifyOnCharge === "on",
      status: "ACTIVE",
      nextRunAt: computeNextRun(d.interval, d.dayOfInterval),
    },
  });

  revalidatePath("/app/member/auto");
  return { ok: "Automatic giving set up." };
}

const editSchema = z.object({
  id: z.string().min(1),
  amount: z.coerce.number().positive("Enter an amount"),
  interval: z.enum(["WEEKLY", "MONTHLY"]),
  dayOfInterval: z.coerce.number().int().min(1).max(28),
  notifyOnCharge: z.string().optional(),
});

export async function editRuleAction(_prev: AutoState, formData: FormData): Promise<AutoState> {
  const user = await requireUser();
  const parsed = editSchema.safeParse({
    id: formData.get("id"),
    amount: formData.get("amount"),
    interval: formData.get("interval"),
    dayOfInterval: formData.get("dayOfInterval"),
    notifyOnCharge: formData.get("notifyOnCharge") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const rule = await prisma.givingRule.findUnique({ where: { id: parsed.data.id } });
  if (!rule || rule.userId !== user.id) return { error: "Schedule not found." };

  const cur = user.preferredCurrency || "NGN";
  await prisma.givingRule.update({
    where: { id: parsed.data.id },
    data: {
      amount: currencyToKobo(parsed.data.amount, cur),
      interval: parsed.data.interval,
      dayOfInterval: parsed.data.dayOfInterval,
      notifyOnCharge: parsed.data.notifyOnCharge === "on",
      nextRunAt: computeNextRun(parsed.data.interval, parsed.data.dayOfInterval),
    },
  });

  revalidatePath("/app/member/auto");
  return { ok: "Schedule updated." };
}

export async function deleteRuleAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id"));
  const rule = await prisma.givingRule.findUnique({ where: { id } });
  if (rule && rule.userId === user.id) await prisma.givingRule.delete({ where: { id } });
  revalidatePath("/app/member/auto");
}

export async function toggleRuleAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id"));
  const rule = await prisma.givingRule.findUnique({ where: { id } });
  if (!rule || rule.userId !== user.id) return;
  await prisma.givingRule.update({
    where: { id },
    data: { status: rule.status === "ACTIVE" ? "PAUSED" : "ACTIVE" },
  });
  revalidatePath("/app/member/auto");
}

/** Demo helper: run a single rule immediately so you can see it work. */
export async function runRuleNowAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const id = String(formData.get("id"));
  const rule = await prisma.givingRule.findUnique({ where: { id } });
  if (!rule || rule.userId !== user.id) return;
  await chargeRule(rule);
  revalidatePath("/app/member/auto");
  revalidatePath("/app/member");
}
