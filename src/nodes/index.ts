import StartNode from './StartNode';
import TaskNode from './TaskNode';
import ApprovalNode from './ApprovalNode';
import AutomatedStepNode from './AutomatedStepNode';
import EndNode from './EndNode';
import { NodeType } from '../types';

export const nodeTypes = {
  [NodeType.START]: StartNode,
  [NodeType.TASK]: TaskNode,
  [NodeType.APPROVAL]: ApprovalNode,
  [NodeType.AUTOMATED_STEP]: AutomatedStepNode,
  [NodeType.END]: EndNode,
} as const;

export { StartNode, TaskNode, ApprovalNode, AutomatedStepNode, EndNode };
