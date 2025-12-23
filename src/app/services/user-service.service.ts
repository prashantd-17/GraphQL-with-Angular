import { Injectable } from '@angular/core';
import { Apollo, QueryRef } from 'apollo-angular';
import { GET_USERS, ADD_USER, UPDATE_USER, DELETE_USER, GET_USER_BY_ID } from '../graphql/user.graphql';

interface AddUserResponse {
  addUser: {
    id: number;
    name: string;
    email: string;
    age: number;
    gender: string;
    mobileNo: string;
    __typename: 'User';
  };
}


@Injectable({
  providedIn: 'root'
})
export class UserService {

private queryRef!: QueryRef<any>;

constructor(private apollo: Apollo) {}

  getUsers(first= 10, after?:string | null) {
    return this.apollo.watchQuery<any>({
      query: GET_USERS,
      errorPolicy : 'all',//none
      variables : {first, after},
      fetchPolicy: 'cache-first',//network-only,cache-first,cache-only
    }).valueChanges;

    // return this.queryRef.valueChanges;
  }

  // loadMoreUsers(endCursor: string){ 
  //   return this.queryRef.fetchMore({
  //     variables: {after: endCursor}
  //   })
  // }

  addUser(name: string, email: string, age:number, gender:string, mobileNo:string) {
    return this.apollo.mutate<AddUserResponse>({
      mutation: ADD_USER,
      errorPolicy : 'all',
      variables: { name, email, age, gender, mobileNo },
      // refetchQueries: [{ query: GET_USERS }],
      // awaitRefetchQueries : true

      update(cache, {data}){
        const newUser = data?.addUser;
        if(!newUser) return;
        cache.modify({
          fields : {
            users(existing = {}){
              return {
                ...existing,
                edges: [
                  {__typename : 'UserEdge', node : newUser},
                  ...(existing.edges || [])
                ]
              }
            }
          }
        })
      }
    });
  }

  updateUser(id: number, name: string, email: string, age:number, gender:string, mobileNo:string) {
    return this.apollo.mutate({
      mutation: UPDATE_USER,
      errorPolicy : 'all',
      variables: { id, name, email, age, gender, mobileNo },
      // refetchQueries: [{ query: GET_USERS }],
      // awaitRefetchQueries : true
    });
  }

  getUserById(id: number) {
    return this.apollo.watchQuery<any>({
      query: GET_USER_BY_ID,
      errorPolicy : 'all',
      variables : {id : Number(id)}
    }).valueChanges;
  }

  deleteUser(id: number) {
    return this.apollo.mutate({
      mutation: DELETE_USER,
      errorPolicy : 'all',
      variables: { id },
      // refetchQueries: [{ query: GET_USERS }],
      update(cache){
        cache.modify({
          fields:{
            users(existing ={}){
              return {
                ...existing,
                edges : existing.edges?.filter(
                  (edge:any) => edge.node.id !== id
                )
              }
            }
          }
        })
      }
    });
  }
}
