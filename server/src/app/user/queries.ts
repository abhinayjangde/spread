export const queries = `#graphql
    verifyGoogleToken(token: String!): String
    getCurrentUser: AuthenticatedUser
    getUserById(id: ID!): User
`;