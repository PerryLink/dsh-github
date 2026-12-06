/**
 * The write tier and the `allowedActions` entry each tool maps to.
 *
 * This map is the single source of the write classification: the approval gate
 * builds its intercept set from it, and the registry registers the write tier
 * only when `enableWriteTools` is on.
 */
export const WRITE_TOOL_ACTIONS = {
    pr_create: 'pr.create',
    pr_merge: 'pr.merge',
    pr_update: 'pr.update',
    review_post: 'review.post',
    issue_open: 'issue.create',
    issue_comment: 'issue.comment',
    issue_close: 'issue.close',
    ci_run: 'ci.run',
};
/** Names of the write tools; registered only with `enableWriteTools: true`. */
export const WRITE_TOOL_NAMES = Object.keys(WRITE_TOOL_ACTIONS);
/** Names of the read-only tools; always registered, never approval-gated. */
export const READ_TOOL_NAMES = [
    'gh_review',
    'gh_issue',
    'gh_search',
    'gh_repo',
    'gh_file',
    'gh_repo_search',
    'gh_checks',
];
/**
 * Tier of one model-facing tool.
 * @param name - tool name.
 * @returns `read`, `write`, or undefined for a name this plugin does not own.
 */
export function toolTierOf(name) {
    if (READ_TOOL_NAMES.includes(name))
        return 'read';
    return name in WRITE_TOOL_ACTIONS ? 'write' : undefined;
}
//# sourceMappingURL=tool-tiers.js.map