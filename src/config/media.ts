export const EXERCISE_IMAGE_BASE_URL =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/a304abf2afcf2d2e89db658431f2a1ae52b5ebf1/exercises';

export function buildExerciseImageRemoteUrl(relativePath: string): string {
  const clean = relativePath.replace(/^\/+/, '');
  return `${EXERCISE_IMAGE_BASE_URL}/${clean}`;
}
