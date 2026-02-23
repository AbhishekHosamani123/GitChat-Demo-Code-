import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import {
  getChatSession,
  getUserChatSessions,
  getSessionMessages,
  addMessage,
  updateChatSession,
} from "./db.queries";
import { generateChatResponse } from "./services/gemini";

export const chatRouter = router({
  /**
   * Get all chat sessions for the current user
   */
  getSessions: protectedProcedure.query(async ({ ctx }) => {
    try {
      const sessions = await getUserChatSessions(ctx.user.id);
      return sessions;
    } catch (error) {
      console.error("Error fetching chat sessions:", error);
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to fetch chat sessions",
      });
    }
  }),

  /**
   * Get messages for a specific session
   */
  getMessages: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ input, ctx }) => {
      try {
        // Verify session belongs to user
        const session = await getChatSession(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Access denied to this session",
          });
        }

        const messages = await getSessionMessages(input.sessionId);
        return messages;
      } catch (error) {
        console.error("Error fetching messages:", error);
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch messages",
        });
      }
    }),

  /**
   * Send a message and get AI response
   */
  sendMessage: protectedProcedure
    .input(z.object({ sessionId: z.number(), message: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        // Verify session belongs to user
        const session = await getChatSession(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Access denied to this session",
          });
        }

        // Store user message
        await addMessage({
          sessionId: input.sessionId,
          role: "user",
          content: input.message,
        });

        // Get conversation history
        const messages = await getSessionMessages(input.sessionId);

        // Generate AI response
        const conversationHistory = messages.map((msg) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        }));

        const response = await generateChatResponse(conversationHistory, {
          type: session.sessionType as "repository" | "user",
          name: session.targetRepo || session.targetUser || "Unknown",
        });

        // Store assistant message
        await addMessage({
          sessionId: input.sessionId,
          role: "assistant",
          content: response,
        });

        // Update session's updatedAt timestamp
        await updateChatSession(input.sessionId, {
          updatedAt: new Date(),
        });

        return {
          success: true,
          response: response,
        };
      } catch (error) {
        console.error("Error sending message:", error);
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to send message",
        });
      }
    }),

  /**
   * Get a specific session with its details
   */
  getSession: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ input, ctx }) => {
      try {
        const session = await getChatSession(input.sessionId);
        if (!session || session.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Access denied to this session",
          });
        }

        const messages = await getSessionMessages(input.sessionId);

        return {
          session,
          messages,
        };
      } catch (error) {
        console.error("Error fetching session:", error);
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to fetch session",
        });
      }
    }),
});
