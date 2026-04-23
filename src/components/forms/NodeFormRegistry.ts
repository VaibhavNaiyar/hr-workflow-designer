import type React from 'react';
import { NodeType } from '../../types';
import type { NodeFormProps } from './types';
import StartNodeForm from './StartNodeForm';
import TaskNodeForm from './TaskNodeForm';
import ApprovalNodeForm from './ApprovalNodeForm';
import AutomatedStepNodeForm from './AutomatedStepNodeForm';
import EndNodeForm from './EndNodeForm';

/**
 * NodeFormRegistry — zero switch statements.
 *
 * To add a new node type:
 *   1. Add the type to the NodeType enum (types.ts)
 *   2. Create the form component
 *   3. Insert ONE line here: [NodeType.MY_TYPE]: MyTypeForm
 *
 * The NodeConfigPanel automatically picks up the new entry with no other changes.
 */
export const NodeFormRegistry: Record<NodeType, React.FC<NodeFormProps>> = {
  [NodeType.START]: StartNodeForm,
  [NodeType.TASK]: TaskNodeForm,
  [NodeType.APPROVAL]: ApprovalNodeForm,
  [NodeType.AUTOMATED_STEP]: AutomatedStepNodeForm,
  [NodeType.END]: EndNodeForm,
};
