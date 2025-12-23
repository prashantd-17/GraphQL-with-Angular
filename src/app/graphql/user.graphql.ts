import { gql } from 'apollo-angular';
import { USER_FIELDS } from './fragments/user.fragment';

export const GET_USERS = gql`
  query GetUsers($first:Int!, $after:ID) {
    users(first: $first, after:$after) {
      edges{
        node{
          ...UserFields
        }
        cursor
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
  ${USER_FIELDS}
`;

export const GET_USER_BY_ID = gql`
  query GetUserById($id: ID!) {
    user(id: $id) {
    ...UserFields
    }
  }
  ${USER_FIELDS}
`;

export const ADD_USER = gql`
  mutation AddUser($name: String!, $email: String!, $gender: String!, $age: Int!, $mobileNo: String! ) {
    addUser(name: $name, email: $email, gender: $gender, age: $age, mobileNo: $mobileNo) {
     ...UserFields
    }
  }
  ${USER_FIELDS}
`;

export const UPDATE_USER = gql`
  mutation UpdateUser($id: ID!, $name: String!, $email: String!, $age: Int!, $gender: String!, $mobileNo: String! ) {
    updateUser(id: $id, name: $name, email: $email, gender: $gender, age: $age, mobileNo: $mobileNo) {
     ...UserFields
    }
  }
  ${USER_FIELDS}
`;

export const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id)
  }
`;
