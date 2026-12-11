import z from "zod";
import { userSchema } from "../modules/users/users.types";


export const chatSchema = z.object({
  id: z.number(),
  title: z.string().min(2),
  firstMemberId: z.number(),
  secondMemberId: z.number(),
});

export const chatWithMembersSchema = chatSchema.extend({
  firstMember: userSchema.pick({ id: true, title: true }),
  secondMember: userSchema.pick({ id: true, title: true }),
});

export const chatWithMembersRowSchema = chatSchema
  .extend({
    firstMemberTitle: userSchema.shape.title,
    secondMemberTitle: userSchema.shape.title,
  })
  .transform(({ firstMemberTitle, secondMemberTitle, ...chat }) => ({
    ...chat,
    firstMember: { id: chat.firstMemberId, title: firstMemberTitle },
    secondMember: { id: chat.secondMemberId, title: secondMemberTitle },
  }));

export const chatCreateSchema = z.object({
  title: z.string().min(2),
  userId: z.number(),
});

export const chatUpdateSchema = z.object({
  title: z.string().min(2),
});

export type ChatType = z.infer<typeof chatSchema>;
export type ChatWithMembersType = z.infer<typeof chatWithMembersSchema>;
export type ChatWithMembersRowType = z.input<typeof chatWithMembersRowSchema>;
export type ChatCreateType = z.infer<typeof chatCreateSchema>;
export type ChatUpdateType = z.infer<typeof chatUpdateSchema>;

export const chatMessageSchema = z.object({
  id: z.number(),
  content: z.string().min(1),
  authorId: z.number(),
});

export const chatCreateMessageSchema = z.object({
  content: z.string().min(1),
});

export type ChatMessageType = z.infer<typeof chatMessageSchema>;
export type ChatMessageCreateType = z.infer<typeof chatCreateMessageSchema>;