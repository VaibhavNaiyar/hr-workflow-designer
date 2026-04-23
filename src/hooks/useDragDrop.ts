import { useCallback, useRef } from 'react';
import { useReactFlow } from 'reactflow';
import { NodeType } from '../types';
import { useWorkflowStore } from '../store/useWorkflowStore';

export function useDragDrop() {
  const { screenToFlowPosition } = useReactFlow();
  const addNode = useWorkflowStore((s) => s.addNode);
  const dragTypeRef = useRef<NodeType | null>(null);

  const onDragStart = useCallback((event: React.DragEvent, nodeType: NodeType) => {
    dragTypeRef.current = nodeType;
    event.dataTransfer.setData('application/workflow-node-type', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  }, []);

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const nodeType = event.dataTransfer.getData('application/workflow-node-type') as NodeType;

      if (!Object.values(NodeType).includes(nodeType)) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode(nodeType, position);
    },
    [screenToFlowPosition, addNode]
  );

  return { onDragStart, onDragOver, onDrop };
}
