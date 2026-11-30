export const mutations = `#graphql   
    createPost(payload: CreatePostData!): Post
    likePost(postId: ID!): Boolean!
    unlikePost(postId: ID!): Boolean!
`;