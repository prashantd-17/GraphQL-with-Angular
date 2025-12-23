import { GraphQLError } from "graphql";

export function authError(message = 'Unauthorized') {
  throw new GraphQLError(message, {
    extensions: {
      code: 'UNAUTHENTICATED'
    }
  });
}

export function forbiddenError(message = 'Forbidden') {
  throw new GraphQLError(message, {
    extensions: {
      code: 'FORBIDDEN'
    }
  });
}

export function validationError(message) {
  throw new GraphQLError(message, {
    extensions: {
      code: 'BAD_USER_INPUT'
    }
  });
}
