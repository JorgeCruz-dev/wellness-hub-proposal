export const paths = {
  root: '/finance',
  lesson: (id: string) => `/finance/lesson/${id}`,
  budget: '/finance/budget',
  goals: '/finance/goals',
} as const;
