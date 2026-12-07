export const chatWithMmbersQuerty = `
    SELECT chats.*,
        firstMember.title AS firstMemberTitle,
        secondMember.title AS secondMemberTitle,
    FROM chats
        JOIN users as firstMember on firstmember.id = chats.firstMemberId
        JOIN users as secondMember on secondmember.id = chats.secondMemberId
`