
export const createPostMutation = `#graphql
    mutation CreatePost($payload: CreatePostData!){
        createPost(payload: $payload) {
            id
        }
    }
`;

export const likePostMutation = `#graphql
    mutation LikePost($postId: ID!) {
        likePost(postId: $postId)
    }
`;

export const unlikePostMutation = `#graphql
    mutation UnlikePost($postId: ID!) {
        unlikePost(postId: $postId)
    }
`;