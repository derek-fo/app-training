import { useCallback, useRef, useState } from 'react';
import { router } from 'expo-router';
import { routineDraftRepository } from '@/db/repositories';

export interface DraftPromptState {
  mode: 'new' | 'edit';
  routineId?: string;
  routineName?: string;
}

/**
 * Gerencia a verificação e o modal de continuação de rascunho
 * para treino novo (RN-69) e edição de treino salvo (RN-78).
 * Fechar o modal sem escolher mantém o rascunho e não abre a tela (E4-31 / E4-47).
 */
export function useWorkoutDraftPrompt() {
  const [prompt, setPrompt] = useState<DraftPromptState | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const openNewWorkout = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const draft = await routineDraftRepository.getNewDraft();
      if (draft) {
        setPrompt({ mode: 'new' });
      } else {
        router.push('/workouts/builder');
      }
    } catch {
      router.push('/workouts/builder');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, []);

  const openEditWorkout = useCallback(
    async (routineId: string, routineName?: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      try {
        const draft = await routineDraftRepository.getEditDraft(routineId);
        if (draft) {
          setPrompt({ mode: 'edit', routineId, routineName });
        } else {
          router.push({
            pathname: '/workouts/builder',
            params: { routineId },
          });
        }
      } catch {
        router.push({
          pathname: '/workouts/builder',
          params: { routineId },
        });
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [],
  );

  const handleContinue = useCallback(() => {
    if (!prompt || busyRef.current) return;
    const current = prompt;
    setPrompt(null);

    if (current.mode === 'edit' && current.routineId) {
      router.push({
        pathname: '/workouts/builder',
        params: { routineId: current.routineId, resumeDraft: '1' },
      });
    } else {
      router.push({
        pathname: '/workouts/builder',
        params: { resumeDraft: '1' },
      });
    }
  }, [prompt]);

  const handleDiscardAndStartFresh = useCallback(async () => {
    if (!prompt || busyRef.current) return;
    const current = prompt;
    busyRef.current = true;
    setBusy(true);
    try {
      if (current.mode === 'edit' && current.routineId) {
        await routineDraftRepository.deleteEditDraft(current.routineId);
        setPrompt(null);
        router.push({
          pathname: '/workouts/builder',
          params: { routineId: current.routineId },
        });
      } else {
        await routineDraftRepository.deleteNewDraft();
        setPrompt(null);
        router.push('/workouts/builder');
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [prompt]);

  const handleDismiss = useCallback(() => {
    if (busyRef.current) return;
    // RN-69 / RN-78 / E4-31 / E4-47: fechar sem escolher mantém o rascunho e não abre a montagem
    setPrompt(null);
  }, []);

  return {
    prompt,
    busy,
    openNewWorkout,
    openEditWorkout,
    handleContinue,
    handleDiscardAndStartFresh,
    handleDismiss,
  };
}
