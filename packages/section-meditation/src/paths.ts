export const paths = {
  root: '/meditation',
  session: (id: string) => `/meditation/session/${id}`,
} as const;
