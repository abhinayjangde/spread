export const types = `#graphql
  type User {
        id: ID!
        firstName: String!
        lastName: String
        avatar: String 
        createdAt: String

        followers(limit: Int = 50, offset: Int = 0): [User]
        following(limit: Int = 50, offset: Int = 0): [User]
        posts(limit: Int = 50, offset: Int = 0): [Post]

        recommendedUsers: [User]
    }

  type AuthenticatedUser {
        id: ID!
        firstName: String!
        lastName: String
        email: String!
        avatar: String
        createdAt: String

        followers(limit: Int = 50, offset: Int = 0): [User]
        following(limit: Int = 50, offset: Int = 0): [User]
        posts(limit: Int = 50, offset: Int = 0): [Post]

        recommendedUsers: [User]
    }
`;