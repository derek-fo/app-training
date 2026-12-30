import { useCallback, useRef, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { routineDraftRepository } from '@/db/repositories';

export interface DraftPromptState {
  mode: 'new' | 'edit';
  routineId?: string;
  routineName?: string;
}

export interface DraftReadErrorState {
  mode: 'new' | 'edit';
  routineId?: string;
  routineName?: string;
  message: string;
}

/**
 * Gerencia a verificação e o modal de continuação de rascunho
 * para treino novo (RN-69) e edição de treino salvo (RN-78).
 *
 * - B-14: mantém trava de navegação até a tela voltar ao foco, impedindo abrir duas montagens.
 * - B-15: falha ao ler o rascunho NÃO abre a montagem vazia; avisa, preserva o rascunho e permite tentar de novo.
 * - B-16: falha ao descartar o rascunho exibe erro amigável e mantém o rascunho e o modal abertos.
 * - E4-31 / E4-47: fechar sem escolher mantém o rascunho e não abre a montagem.
 */
export function useWorkoutDraftPrompt() {
  const [prompt, setPrompt] = useState<DraftPromptState | null>(null);
  const [promptError, setPromptError] = useState<string | null>(null);
  const [readError, setReadError] = useState<DraftReadErrorState | null>(null);
  const [busy, setBusy] = useState(false);

  const busyRef = useRef(false);
  const navigatingRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      navigatingRef.current = false;
      busyRef.current = false;
      setBusy(false);
    }, []),
  );

  const openNewWorkout = useCallback(async () => {
    if (busyRef.current || navigatingRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setReadError(null);
    setPromptError(null);

    try {
      const draft = await routineDraftRepository.getNewDraft();
      if (draft) {
        setPrompt({ mode: 'new' });
        busyRef.current = false;
        setBusy(false);
      } else {
        navigatingRef.current = true;
        router.push('/workouts/builder');
        // Mantém trava até o retorno do foco (B-14)
      }
    } catch {
      busyRef.current = false;
      setBusy(false);
      setReadError({
        mode: 'new',
        message:
          'Não foi possível verificar se existe um rascunho salvo. Nenhum dado foi apagado. Tente novamente.',
      });
    }
  }, []);

  const openEditWorkout = useCallback(
    async (routineId: string, routineName?: string) => {
      if (busyRef.current || navigatingRef.current) return;
      busyRef.current = true;
      setBusy(true);
      setReadError(null);
      setPromptError(null);

      try {
        const draft = await routineDraftRepository.getEditDraft(routineId);
        if (draft) {
          setPrompt({ mode: 'edit', routineId, routineName });
          busyRef.current = false;
          setBusy(false);
        } else {
          navigatingRef.current = true;
          router.push({
            pathname: '/workouts/builder',
            params: { routineId },
          });
          // Mantém trava até o retorno do foco (B-14)
        }
      } catch {
        busyRef.current = false;
        setBusy(false);
        setReadError({
          mode: 'edit',
          routineId,
          routineName,
          message:
            'Não foi possível verificar se existem alterações salvas em rascunho para este treino. Nenhum dado foi apagado. Tente novamente.',
        });
      }
    },
    [],
  );

  const handleContinue = useCallback(() => {
    if (!prompt || busyRef.current || navigatingRef.current) return;
    const current = prompt;
    navigatingRef.current = true;
    busyRef.current = true;
    setBusy(true);
    setPromptError(null);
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
    if (!prompt || busyRef.current || navigatingRef.current) return;
    const current = prompt;
    busyRef.current = true;
    setBusy(true);
    setPromptError(null);

    try {
      if (current.mode === 'edit' && current.routineId) {
        await routineDraftRepository.deleteEditDraft(current.routineId);
        navigatingRef.current = true;
        setPrompt(null);
        router.push({
          pathname: '/workouts/builder',
          params: { routineId: current.routineId },
        });
      } else {
        await routineDraftRepository.deleteNewDraft();
        navigatingRef.current = true;
        setPrompt(null);
        router.push('/workouts/builder');
      }
    } catch {
      busyRef.current = false;
      setBusy(false);
      setPromptError(
        current.mode === 'edit'
          ? 'Não foi possível descartar o rascunho da edição. Suas alterações continuam guardadas. Tente novamente.'
          : 'Não foi possível descartar o rascunho agora. Seu treino em montagem continua guardado. Tente novamente.',
      );
    }
  }, [prompt]);

  const handleDismiss = useCallback(() => {
    if (busyRef.current) return;
    // RN-69 / RN-78 / E4-31 / E4-47: fechar sem escolher mantém o rascunho e não abre a montagem
    setPromptError(null);
    setPrompt(null);
  }, []);

  const handleRetryReadError = useCallback(() => {
    if (!readError || busyRef.current || navigatingRef.current) return;
    const target = readError;
    if (target.mode === 'edit' && target.routineId) {
      openEditWorkout(target.routineId, target.routineName).catch(() => {});
    } else {
      openNewWorkout().catch(() => {});
    }
  }, [openEditWorkout, openNewWorkout, readError]);

  const handleDismissReadError = useCallback(() => {
    if (busyRef.current) return;
    setReadError(null);
  }, []);

  return {
    prompt,
    promptError,
    readError,
    busy,
    openNewWorkout,
    openEditWorkout,
    handleContinue,
    handleDiscardAndStartFresh,
    handleDismiss,
    handleRetryReadError,
    handleDismissReadError,
  };
}
