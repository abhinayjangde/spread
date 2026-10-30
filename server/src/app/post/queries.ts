export const queries = `#graphql
    getAllPosts(limit: Int = 50, offset: Int = 0): [Post]
    getSignedURLForPostImage(imageName: String!, imageType: String!): String
`;