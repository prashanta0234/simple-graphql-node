import GraphQLJSON from 'graphql-type-json';
import { GraphQLScalarType } from 'graphql';
import { Kind } from 'graphql/language/index.js';

export const JSON = GraphQLJSON;

export const Long = new GraphQLScalarType({
  name: 'Long',
  description: 'Long custom scalar type for timestamp values',
  serialize(value) {
    return parseInt(value, 10);
  },
  parseValue(value) {
    return parseInt(value, 10);
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.INT || ast.kind === Kind.STRING) {
      return parseInt(ast.value, 10);
    }
    return null;
  }
});

export default {
  JSON,
  Long
};
