/** Query filter for items visible on the public site (drafts excluded). */
export const PUBLISHED = { published: { $ne: false } } as const;
