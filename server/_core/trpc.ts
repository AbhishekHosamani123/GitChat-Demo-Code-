import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from '@shared/const';
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext } from "./context";
import { upsertUser, getUserByOpenId } from "../db";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  // Mock user for local development testing
  let mockUser = ctx.user;

  if (!mockUser) {
    try {
      await upsertUser({
        openId: "mock_local_dev_user",
        name: "Local Tester",
        role: "admin",
      });
      mockUser = await getUserByOpenId("mock_local_dev_user");
    } catch (e) {
      console.error("[TRPC Mock] Failed to upsert mock user:", e);
      mockUser = { id: 1, name: "Local Tester", role: "admin" } as any;
    }
  }

  return next({
    ctx: {
      ...ctx,
      user: mockUser,
    },
  });
});

export const protectedProcedure = t.procedure.use(requireUser);

export const adminProcedure = t.procedure.use(
  t.middleware(async opts => {
    const { ctx, next } = opts;

    if (!ctx.user || ctx.user.role !== 'admin') {
      throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
    }

    return next({
      ctx: {
        ...ctx,
        user: ctx.user,
      },
    });
  }),
);
