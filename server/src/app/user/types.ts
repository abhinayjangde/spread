export const types = `#graphql
  type User {
        id: ID!
        firstName: String!
        lastName: String
        avatar: String 
        createdAt: String

        followers: [User]
        following: [User]
        posts: [Post]

        recommendedUsers: [User]
    }

  type AuthenticatedUser {
        id: ID!
        firstName: String!
        lastName: String
        email: String!
        avatar: String
        createdAt: String

        followers: [User]
        following: [User]
        posts: [Post]

        recommendedUsers: [User]
    }
`;