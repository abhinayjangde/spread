export const verifyUserGoogleTokenQuery = `#graphql
  query VerifyGoogleToken($token: String!) {
    verifyGoogleToken(token: $token)
}
`;

export const getCurrentUserQuery = `#graphql
  query GetCurrentUser {
    getCurrentUser {
      id,
      email,
      avatar,
      firstName,
      lastName,
      recommendedUsers {
        id,
        firstName,
        lastName,
        avatar
      },
      followers {
        id,
        firstName,
        lastName,
        avatar
      },
      following {
        id,
        firstName,
        lastName,
        avatar
      },
      posts {
        id,
        content,
        imageURL,
        likeCount,
        likedByMe,
        author {
          firstName,
          lastName,
          avatar
        }
      }
    }
}`;

export const getUserByIdQuery = `#graphql
  query GetUserById($id: ID!) {
    getUserById(id: $id) {
      id,
      firstName,
      lastName,
      avatar,
      createdAt,
      followers {
        id,
        firstName,
        lastName,
        avatar
      },
      following {
        id,
        firstName,
        lastName,
        avatar
      },
      posts {
        id,
        content,
        imageURL,
        createdAt,
        likeCount,
        likedByMe,
        author {
          id,
          firstName,
          lastName,
          avatar
        }
      }
    }
}`;