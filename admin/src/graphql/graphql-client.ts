import { GraphQLClient } from 'graphql-request';
import { createClient as createWSClient } from 'graphql-ws';

export const graphqlClient = new GraphQLClient('http://localhost:5248/graphql');

export const wsClient = createWSClient({
  url: 'ws://localhost:5248/graphql',
});
