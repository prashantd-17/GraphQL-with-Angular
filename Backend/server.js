import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import db from "./database/database.js";
import { InMemoryLRUCache } from "@apollo/utils.keyvaluecache";
import { authError } from "./errors.js";

const typeDefs = `#graphql
  type User {
    id: ID!
    name: String
    email: String
    age: Int
    gender: String
    mobileNo: String
    role: String
  }

  type UserEdge {
    node: User!
    cursor: ID!
  }

  type PageInfo {
    endCursor: ID
    hasNextPage: Boolean!
  }

  type UserConnection {
    edges: [UserEdge!]!
    pageInfo: PageInfo!
  }

  type Query {
    users(first: Int!, after: ID): UserConnection!
    user(id: ID!): User
  }

  type Mutation {
    addUser(
      name: String!
      email: String!
      age: Int!
      gender: String!
      mobileNo: String!
    ): User!

    updateUser(
      id: ID!
      name: String!
      email: String!
      age: Int!
      gender: String!
      mobileNo: String!
    ): User!

    deleteUser(id: ID!): Boolean!
  }
`;


const resolvers = {
  Query: {
    users: (_, { first, after }, context) => {
      const { user, clientType } = context;

      if (!user) authError();

      let query = `SELECT * FROM users`;
      const params = [];

      if (after) {
        query += ` WHERE id > ?`;
        params.push(after);
      }

      query += ` ORDER BY id ASC LIMIT ?`;
      params.push(first + 1);

      const rows = db.prepare(query).all(...params);

      const hasNextPage = rows.length > first;
      const slicedRows = hasNextPage ? rows.slice(0, first) : rows;

      const edges = slicedRows.map(u => ({
        node:
          clientType === "admin"
            ? u // admin 
            : {  // web client
                id: u.id,
                name: u.name,
                email: u.email,
                age: u.age,
                gender: u.gender,
                mobileNo: u.mobileNo
              },
        cursor: u.id
      }));

      return {
        edges,
        pageInfo: {
          endCursor: edges.length
            ? edges[edges.length - 1].cursor
            : null,
          hasNextPage
        }
      };
    },

    user: (_, { id }, { user }) => {
      if (!user) throw new Error("Unauthorized");
      return db.prepare(`SELECT * FROM users WHERE id = ?`).get(id);
    }
  },

  Mutation: {
    addUser: (_, args, { user }) => {
      if (!user) throw new Error("Unauthorized");

      const result = db.prepare(
        `INSERT INTO users (name, email, age, gender, mobileNo)
         VALUES (?, ?, ?, ?, ?)`
      ).run(
        args.name,
        args.email,
        args.age,
        args.gender,
        args.mobileNo
      );

      return {
        id: result.lastInsertRowid,
        ...args
      };
    },

    updateUser: (_, args, { user }) => {
      if (!user) throw new Error("Unauthorized");

      db.prepare(
        `UPDATE users
         SET name=?, email=?, age=?, gender=?, mobileNo=?
         WHERE id=?`
      ).run(
        args.name,
        args.email,
        args.age,
        args.gender,
        args.mobileNo,
        args.id
      );

      return args;
    },

    deleteUser: (_, { id }, { user, clientType }) => {
      if (!user || clientType !== "admin") {
        throw new Error("Forbidden (Admin only)");
      }

      db.prepare(`DELETE FROM users WHERE id=?`).run(id);
      return true;
    }
  }
};

const server = new ApolloServer({
  typeDefs,
  resolvers,
   persistedQueries: {
    cache: new InMemoryLRUCache({
      maxSize: 1000,//queries
      ttl: 3600 //1 hour
    })
  }
});

const { url } = await startStandaloneServer(server, {
  listen: { port: 9000 },
  context: async ({ req }) => {
    const token = req.headers.authorization || null;
    const clientType = req.headers["x-client-type"] || "web";

    const user = token
      ? {
          id: 1,
          role: clientType === "web" ? "ADMIN" : "USER"
        }
      : null;

    return { user, clientType };
  }
});

console.log(`GraphQL Server running at ${url}`);