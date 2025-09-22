import { gql } from 'graphql-tag';

export const typeDefs = gql`
  scalar JSON
  scalar Long

  type Action {
    _id: ID!
    createdAt: Long!
    updatedAt: Long
    name: String!
    description: String
    functionString: String
    resourceTemplateId: ID
    resourceTemplate: ResourceTemplate
  }

  type Trigger {
    _id: ID!
    createdAt: Long!
    updatedAt: Long
    name: String!
    description: String
    functionString: String
    resourceTemplateId: ID
    resourceTemplate: ResourceTemplate
  }

  type Response {
    _id: ID!
    createdAt: Long!
    updatedAt: Long
    name: String!
    description: String
    platforms: [ResponsePlatform]
  }

  type ResponsePlatform {
    integrationId: ID
    build: Int
    localeGroups: [ResponseLocaleGroup]
  }

  type ResponseLocaleGroup {
    localeGroupId: ID
    variations: [ResponseVariation]
    name: String!
    responses: JSON
    _id: ID!
    createdAt: Long!
    updatedAt: Long
    description: String
    schema: JSON
    integrationId: String
    functionString: String
    key: String
  }

  type ResponseVariation {
    _id: ID!
    name: String
    text: String
  }

  type ResourceTemplate {
    _id: ID!
    name: String!
    schema: JSON
  }

  type NodeObject {
    _id: ID!
    name: String!
    triggerId: ID
    trigger: Trigger
    responseIds: [ID]
    actionIds: [ID]
    parentIds: [ID]
    parents: [NodeObject]
  }

  type Query {
    node(nodeId: ID!): NodeObject
    action(actionId: ID!): Action
    actions: [Action]
    trigger(triggerId: ID!): Trigger
    triggers: [Trigger]
    response(responseId: ID!): Response
    responses: [Response]
    resourceTemplate(templateId: ID!): ResourceTemplate
    resourceTemplates: [ResourceTemplate]
  }
`;

export default typeDefs;
