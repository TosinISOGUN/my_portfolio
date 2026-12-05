/** The domain of a project's live site, as it would read in a browser's address bar. */
export const siteAddress = (url: string) => new URL(url).hostname.replace(/^www\./, "");
