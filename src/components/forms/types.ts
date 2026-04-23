import type { AnyNodeData } from '../../types';

export interface NodeFormProps {
  nodeId: string;
  data: AnyNodeData;
  onChange: (data: Partial<AnyNodeData>) => void;
}
