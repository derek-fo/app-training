import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Animated,
  PanResponder,
  Platform,
  View,
  type GestureResponderHandlers,
  type LayoutChangeEvent,
} from 'react-native';
import * as Haptics from 'expo-haptics';

export interface DragHandleBinding {
  panHandlers: GestureResponderHandlers;
  onWebPointerDown?: (event: unknown) => void;
}

export interface DraggableItemControls {
  index: number;
  total: number;
  isDragging: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  moveUp: () => void;
  moveDown: () => void;
  dragHandleProps: DragHandleBinding;
}

interface DraggableOrderListProps<T> {
  items: T[];
  keyExtractor: (item: T) => string;
  onReorderChange: (nextItems: T[]) => void;
  onReorderCommit?: (nextItems: T[]) => void;
  onDraggingChange?: (dragging: boolean) => void;
  gap?: number;
  disabled?: boolean;
  renderItem: (item: T, controls: DraggableItemControls) => ReactNode;
}

function swapItems<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  const copy = [...list];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

interface DraggableRowProps<T> {
  item: T;
  itemKey: string;
  index: number;
  total: number;
  isDragging: boolean;
  dragY: Animated.Value;
  gap: number;
  disabled: boolean;
  onMeasure: (key: string, height: number) => void;
  onStartDrag: (key: string) => void;
  onMoveDrag: (rawDy: number) => void;
  onEndDrag: () => void;
  onMoveBy: (index: number, delta: -1 | 1) => void;
  renderItem: (item: T, controls: DraggableItemControls) => ReactNode;
}

function DraggableRow<T>({
  item,
  itemKey,
  index,
  total,
  isDragging,
  dragY,
  gap,
  disabled,
  onMeasure,
  onStartDrag,
  onMoveDrag,
  onEndDrag,
  onMoveBy,
  renderItem,
}: DraggableRowProps<T>) {
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => Platform.OS !== 'web' && !disabled,
        onMoveShouldSetPanResponder: () => Platform.OS !== 'web' && !disabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          onStartDrag(itemKey);
        },
        onPanResponderMove: (_evt, gestureState) => {
          onMoveDrag(gestureState.dy);
        },
        onPanResponderRelease: () => {
          onEndDrag();
        },
        onPanResponderTerminate: () => {
          onEndDrag();
        },
      }),
    [disabled, itemKey, onEndDrag, onMoveDrag, onStartDrag],
  );

  const onWebPointerDown = useCallback(
    (rawEvent: unknown) => {
      if (Platform.OS !== 'web' || disabled) return;
      if (typeof window === 'undefined') return;

      const evt = rawEvent as {
        clientY?: number;
        nativeEvent?: { clientY?: number };
        preventDefault?: () => void;
        stopPropagation?: () => void;
      };
      const startClientY = evt.clientY ?? evt.nativeEvent?.clientY;
      if (typeof startClientY !== 'number') return;

      evt.preventDefault?.();
      evt.stopPropagation?.();

      onStartDrag(itemKey);

      const prevUserSelect =
        typeof document !== 'undefined' ? document.body.style.userSelect : '';
      if (typeof document !== 'undefined') {
        document.body.style.userSelect = 'none';
      }

      const handlePointerMove = (moveEvt: PointerEvent) => {
        onMoveDrag(moveEvt.clientY - startClientY);
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
        window.removeEventListener('pointercancel', handlePointerUp);
        if (typeof document !== 'undefined') {
          document.body.style.userSelect = prevUserSelect;
        }
      };

      const handlePointerUp = () => {
        cleanup();
        onEndDrag();
      };

      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      window.addEventListener('pointercancel', handlePointerUp);
    },
    [disabled, itemKey, onEndDrag, onMoveDrag, onStartDrag],
  );

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      onMeasure(itemKey, event.nativeEvent.layout.height + gap);
    },
    [gap, itemKey, onMeasure],
  );

  const dragHandleProps = useMemo<DragHandleBinding>(
    () => ({
      panHandlers: panResponder.panHandlers,
      onWebPointerDown: Platform.OS === 'web' ? onWebPointerDown : undefined,
    }),
    [onWebPointerDown, panResponder.panHandlers],
  );

  const controls = useMemo<DraggableItemControls>(
    () => ({
      index,
      total,
      isDragging,
      canMoveUp: index > 0 && !disabled,
      canMoveDown: index < total - 1 && !disabled,
      moveUp: () => onMoveBy(index, -1),
      moveDown: () => onMoveBy(index, 1),
      dragHandleProps,
    }),
    [disabled, dragHandleProps, index, isDragging, onMoveBy, total],
  );

  return (
    <Animated.View
      onLayout={handleLayout}
      style={{
        marginBottom: index < total - 1 ? gap : 0,
        zIndex: isDragging ? 50 : 1,
        elevation: isDragging ? 8 : 0,
        transform: isDragging ? [{ translateY: dragY }, { scale: 1.01 }] : [],
        opacity: isDragging ? 0.96 : 1,
      }}
    >
      {renderItem(item, controls)}
    </Animated.View>
  );
}

const MemoDraggableRow = React.memo(DraggableRow) as typeof DraggableRow;

export function DraggableOrderList<T>({
  items,
  keyExtractor,
  onReorderChange,
  onReorderCommit,
  onDraggingChange,
  gap = 12,
  disabled = false,
  renderItem,
}: DraggableOrderListProps<T>) {
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [dragY] = useState(() => new Animated.Value(0));

  const itemsRef = useRef(items);
  const heightsRef = useRef<Map<string, number>>(new Map());
  const activeKeyRef = useRef<string | null>(null);
  const swappedShiftRef = useRef(0);
  const didSwapRef = useRef(false);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    return () => {
      onDraggingChange?.(false);
    };
  }, [onDraggingChange]);

  const handleMeasure = useCallback((key: string, totalHeight: number) => {
    heightsRef.current.set(key, totalHeight);
  }, []);

  const handleStartDrag = useCallback(
    (key: string) => {
      if (disabled) return;
      activeKeyRef.current = key;
      swappedShiftRef.current = 0;
      didSwapRef.current = false;
      dragY.setValue(0);
      setDraggingKey(key);
      onDraggingChange?.(true);
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    },
    [disabled, dragY, onDraggingChange],
  );

  const handleMoveDrag = useCallback(
    (rawDy: number) => {
      const activeKey = activeKeyRef.current;
      if (!activeKey) return;

      let list = itemsRef.current;
      let activeIndex = list.findIndex((item) => keyExtractor(item) === activeKey);
      if (activeIndex < 0) return;

      let visualDy = rawDy - swappedShiftRef.current;
      let changed = false;

      // Move down
      while (activeIndex < list.length - 1) {
        const nextKey = keyExtractor(list[activeIndex + 1]);
        const nextHeight = heightsRef.current.get(nextKey) ?? 96;
        if (visualDy > nextHeight * 0.5) {
          list = swapItems(list, activeIndex, activeIndex + 1);
          activeIndex += 1;
          swappedShiftRef.current += nextHeight;
          visualDy = rawDy - swappedShiftRef.current;
          changed = true;
        } else {
          break;
        }
      }

      // Move up
      while (activeIndex > 0) {
        const prevKey = keyExtractor(list[activeIndex - 1]);
        const prevHeight = heightsRef.current.get(prevKey) ?? 96;
        if (visualDy < -prevHeight * 0.5) {
          list = swapItems(list, activeIndex, activeIndex - 1);
          activeIndex -= 1;
          swappedShiftRef.current -= prevHeight;
          visualDy = rawDy - swappedShiftRef.current;
          changed = true;
        } else {
          break;
        }
      }

      dragY.setValue(visualDy);

      if (changed) {
        didSwapRef.current = true;
        itemsRef.current = list;
        onReorderChange(list);
        if (Platform.OS !== 'web') {
          Haptics.selectionAsync().catch(() => {});
        }
      }
    },
    [dragY, keyExtractor, onReorderChange],
  );

  const handleEndDrag = useCallback(() => {
    if (!activeKeyRef.current) return;
    activeKeyRef.current = null;
    swappedShiftRef.current = 0;
    dragY.setValue(0);
    setDraggingKey(null);
    onDraggingChange?.(false);

    if (didSwapRef.current) {
      didSwapRef.current = false;
      onReorderCommit?.(itemsRef.current);
    }
  }, [dragY, onDraggingChange, onReorderCommit]);

  const handleMoveBy = useCallback(
    (index: number, delta: -1 | 1) => {
      if (disabled) return;
      const list = itemsRef.current;
      const targetIndex = index + delta;
      if (targetIndex < 0 || targetIndex >= list.length) return;

      const nextList = swapItems(list, index, targetIndex);
      itemsRef.current = nextList;
      onReorderChange(nextList);
      onReorderCommit?.(nextList);
      if (Platform.OS !== 'web') {
        Haptics.selectionAsync().catch(() => {});
      }
    },
    [disabled, onReorderChange, onReorderCommit],
  );

  return (
    <View>
      {items.map((item, index) => {
        const key = keyExtractor(item);
        return (
          <MemoDraggableRow
            key={key}
            item={item}
            itemKey={key}
            index={index}
            total={items.length}
            isDragging={draggingKey === key}
            dragY={dragY}
            gap={gap}
            disabled={disabled}
            onMeasure={handleMeasure}
            onStartDrag={handleStartDrag}
            onMoveDrag={handleMoveDrag}
            onEndDrag={handleEndDrag}
            onMoveBy={handleMoveBy}
            renderItem={renderItem}
          />
        );
      })}
    </View>
  );
}
