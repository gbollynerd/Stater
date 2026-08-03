"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, destroySession, homeFor } from "@/lib/auth";

const signupSchema = z.object({
  name: z.string().min(2, "Enter your name"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["MEMBER", "CHURCH"]),
  churchName: z.string().optional(),
  homeChurchId: z.string().optional(),
});

export type ActionState = { error?: string } | undefined;

export async function signupAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    churchName: formData.get("churchName") || undefined,
    homeChurchId: formData.get("homeChurchId") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { name, email, password, role, churchName, homeChurchId } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) return { error: "An account with that email already exists." };

  if (role === "CHURCH" && (!churchName || churchName.trim().length < 2)) {
    return { error: "Enter your church name." };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      homeChurchId: role === "MEMBER" ? homeChurchId || null : null,
    },
  });

  if (role === "CHURCH") {
    const church = await prisma.church.create({
      data: { name: churchName!.trim(), ownerUserId: user.id },
    });
    await prisma.payPoint.createMany({
      data: [
        { churchId: church.id, type: "TITHE", slug: `tithe-${church.id.slice(-6)}`, note: "Give your tithe" },
        { churchId: church.id, type: "OFFERING", slug: `offering-${church.id.slice(-6)}`, note: "Give an offering" },
      ],
    });
  }

  await createSession(user.id, user.role);
  // New members complete onboarding first; churches go straight to their console.
  redirect(user.role === "MEMBER" ? "/onboarding" : homeFor(user.role));
}

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user) return { error: "Invalid email or password." };

  const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!ok) return { error: "Invalid email or password." };

  await createSession(user.id, user.role);
  const next = formData.get("next")?.toString();
  redirect(next && next.startsWith("/app") ? next : homeFor(user.role));
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
