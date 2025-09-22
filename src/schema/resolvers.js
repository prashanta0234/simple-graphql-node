import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import scalars from './scalars.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const loadData = (filename) => {
  try {
    const filePath = join(__dirname, '..', 'data', filename);
    const data = readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error loading ${filename}:`, error.message);
    return [];
  }
};

const actions = loadData('action.json');
const triggers = loadData('trigger.json');
const responses = loadData('response.json');
const nodes = loadData('node.json');
const resourceTemplates = loadData('resourceTemplate.json');

const findById = (collection, id) => {
  return collection.find(item => item._id === id) || null;
};

const findByIds = (collection, ids) => {
  if (!ids || !Array.isArray(ids)) return [];
  return collection.filter(item => ids.includes(item._id));
};

const findParentNodes = (parentCompositeIds) => {
  if (!parentCompositeIds || parentCompositeIds.length === 0) return [];
  
  return parentCompositeIds.map(compositeId => {
    const parentNode = nodes.find(node => node.compositeId === compositeId);
    if (parentNode) {
      return {
        _id: parentNode._id,
        name: parentNode.name,
        triggerId: parentNode.trigger,
        responseIds: parentNode.responses || [],
        actionIds: [...(parentNode.actions || []), ...(parentNode.postActions || [])],
        parentIds: parentNode.parents || [],
        parents: findParentNodes(parentNode.parents || [])
      };
    }
    return null;
  }).filter(Boolean);
};

const getAllActionIds = (node) => {
  const actionIds = [];
  if (node.actions) actionIds.push(...node.actions);
  if (node.preActions) actionIds.push(...node.preActions);
  if (node.postActions) actionIds.push(...node.postActions);
  return actionIds;
};

export const resolvers = {
  ...scalars,

  Query: {
    node: (parent, { nodeId }, context) => {
      
      const node = findById(nodes, nodeId);
      if (!node) {
        throw new Error(`Node with ID ${nodeId} not found`);
      }
      
      return {
        _id: node._id,
        name: node.name,
        triggerId: node.trigger,
        responseIds: node.responses || [],
        actionIds: getAllActionIds(node),
        parentIds: node.parents || []
      };
    },

    action: (parent, { actionId }, context) => {
      console.log(`Querying action: ${actionId} for user:`, context.user?.userId);
      
      const action = findById(actions, actionId);
      if (!action) {
        throw new Error(`Action with ID ${actionId} not found`);
      }
      
      return {
        _id: action._id,
        createdAt: action.createdAt || Date.now(),
        updatedAt: action.updatedAt || null,
        name: action.name,
        description: action.description || '',
        functionString: action.functionString || '',
        resourceTemplateId: action.resourceTemplateId
      };
    },

    actions: (parent, args, context) => {
      console.log(`Querying all actions for user:`, context.user?.userId);
      
      return actions.map(action => ({
        _id: action._id,
        createdAt: action.createdAt || Date.now(),
        updatedAt: action.updatedAt || null,
        name: action.name,
        description: action.description || '',
        functionString: action.functionString || '',
        resourceTemplateId: action.resourceTemplateId
      }));
    },

    trigger: (parent, { triggerId }, context) => {
      console.log(`Querying trigger: ${triggerId} for user:`, context.user?.userId);
      
      const trigger = findById(triggers, triggerId);
      if (!trigger) {
        throw new Error(`Trigger with ID ${triggerId} not found`);
      }
      
      return {
        _id: trigger._id,
        createdAt: trigger.createdAt || Date.now(),
        updatedAt: trigger.updatedAt || null,
        name: trigger.name,
        description: trigger.description || '',
        functionString: trigger.functionString || '',
        resourceTemplateId: trigger.resourceTemplateId
      };
    },

    triggers: (parent, args, context) => {
      console.log(`Querying all triggers for user:`, context.user?.userId);
      
      return triggers.map(trigger => ({
        _id: trigger._id,
        createdAt: trigger.createdAt || Date.now(),
        updatedAt: trigger.updatedAt || null,
        name: trigger.name,
        description: trigger.description || '',
        functionString: trigger.functionString || '',
        resourceTemplateId: trigger.resourceTemplateId
      }));
    },

    response: (parent, { responseId }, context) => {
      console.log(`Querying response: ${responseId} for user:`, context.user?.userId);
      
      const response = findById(responses, responseId);
      if (!response) {
        throw new Error(`Response with ID ${responseId} not found`);
      }
      
      return {
        _id: response._id,
        createdAt: response.createdAt || Date.now(),
        updatedAt: response.updatedAt || null,
        name: response.name,
        description: response.description || '',
        platforms: response.platforms || []
      };
    },

    responses: (parent, args, context) => {
      console.log(`Querying all responses for user:`, context.user?.userId);
      
      return responses.map(response => ({
        _id: response._id,
        createdAt: response.createdAt || Date.now(),
        updatedAt: response.updatedAt || null,
        name: response.name,
        description: response.description || '',
        platforms: response.platforms || []
      }));
    },

    resourceTemplate: (parent, { templateId }, context) => {
      console.log(`Querying resource template: ${templateId} for user:`, context.user?.userId);
      
      const template = findById(resourceTemplates, templateId);
      if (!template) {
        throw new Error(`Resource template with ID ${templateId} not found`);
      }
      
      return {
        _id: template._id,
        name: template.name,
        schema: template.schema || {}
      };
    },

    resourceTemplates: (parent, args, context) => {
      console.log(`Querying all resource templates for user:`, context.user?.userId);
      
      return resourceTemplates.map(template => ({
        _id: template._id,
        name: template.name,
        schema: template.schema || {}
      }));
    }
  },

  NodeObject: {
    trigger: (parent) => {
      if (!parent.triggerId) return null;
      const trigger = findById(triggers, parent.triggerId);
      if (!trigger) return null;
      
      return {
        _id: trigger._id,
        createdAt: trigger.createdAt || Date.now(),
        updatedAt: trigger.updatedAt || null,
        name: trigger.name,
        description: trigger.description || '',
        functionString: trigger.functionString || '',
        resourceTemplateId: trigger.resourceTemplateId
      };
    },

    parents: (parent) => {
      return findParentNodes(parent.parentIds);
    }
  },

  Trigger: {
    resourceTemplate: (parent) => {
      if (!parent.resourceTemplateId) return null;
      const template = findById(resourceTemplates, parent.resourceTemplateId);
      if (!template) return null;
      
      return {
        _id: template._id,
        name: template.name,
        schema: template.schema || {}
      };
    }
  },

  Action: {
    resourceTemplate: (parent) => {
      if (!parent.resourceTemplateId) return null;
      const template = findById(resourceTemplates, parent.resourceTemplateId);
      if (!template) return null;
      
      return {
        _id: template._id,
        name: template.name,
        schema: template.schema || {}
      };
    }
  },

  Response: {
    platforms: (parent) => {
      return parent.platforms || [];
    }
  },

  ResponsePlatform: {
    localeGroups: (parent) => {
      return parent.localeGroups || [];
    }
  },

  ResponseLocaleGroup: {
    variations: (parent) => {
      return parent.variations || [];
    }
  }
};

export default resolvers;
