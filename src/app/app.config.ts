import { ApplicationConfig, inject } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';
import { provideApollo, Query } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { InMemoryCache } from '@apollo/client/core';
import { provideToastr } from 'ngx-toastr';
import { provideAnimations } from '@angular/platform-browser/animations';
import { setContext } from '@apollo/client/link/context';
import { createPersistedQueryLink } from '@apollo/client/link/persisted-queries';
import { sha256 } from './graphql/sha256';
import { onError } from '@apollo/client/link/error';

export const appConfig: ApplicationConfig = {
  providers: [provideRouter(routes), provideHttpClient(), 
   provideApollo(() => {
    
  const httpLink = inject(HttpLink);

  const authLink = setContext(() => {
    return {
      headers: {
        Authorization: 'Bearer demo-token',
        'x-client-type': 'web'
      }
    };
  });

  const errorLink = onError(({ graphQLErrors, networkError }) => {

    if (graphQLErrors) {
      graphQLErrors.forEach(err => {
        console.error('[GraphQL error]', err.message, err.extensions?.['code']);
      });
    }

    if (networkError) {
      console.error('[Network error]', networkError);
    }
  });

  const persistedQueryLink = createPersistedQueryLink({
    sha256
  });

  return {
    link: persistedQueryLink
    .concat(errorLink)
      .concat(authLink)
      .concat(
        httpLink.create({
          uri: 'http://localhost:9000/graphql',
          withCredentials : true
        })
      ),

    cache: new InMemoryCache({
      typePolicies: {
        Query: {
          fields: {
            users: {
              keyArgs: ['first', 'after'],
              // merge(existing = { edges: [] }, incoming) {
              //   return {
              //     ...incoming,
              //     edges: [...existing.edges, ...incoming.edges]
              //   };
              // }
            }
          }
        }
      }
    })
  };
}),
    provideAnimations(),
  provideToastr({
      timeOut: 3000,
      positionClass: 'toast-top-right',
      preventDuplicates: true
    })]
};
