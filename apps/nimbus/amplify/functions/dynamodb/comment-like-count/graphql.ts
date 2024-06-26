// Query to get the comment from id
export const getCommentQuery = `
  query GetComment($commentId: ID!) {
    getComment(id: $commentId) {
      id
      likesCount
      version
    }
  }
`;

// Query to update a comment with given version and id to new likes count
export const updateCommentMutation = `
  mutation UpdateComment($condition: ModelCommentConditionInput!, $input: UpdateCommentInput!) {
    updateComment(condition: $condition, input: $input) {
      id
      likesCount
    }
  }
`;
