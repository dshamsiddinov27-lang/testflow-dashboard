// ================================================
// GITHUB INTEGRATION
// Approve qilingan test → GitHub repo ga push
// ================================================

import { Octokit } from '@octokit/rest';

interface PushResult {
  success: boolean;
  url?: string;
  error?: string;
}

export async function pushToGitHub(
  fileName: string,
  content: string,
  commitMessage: string
): Promise<PushResult> {
  const token  = process.env.GITHUB_TOKEN;
  const repo   = process.env.GITHUB_REPO;   // "owner/repo-name"
  const branch = process.env.GITHUB_BRANCH || 'main';

  if (!token || !repo) {
    return { success: false, error: 'GITHUB_TOKEN yoki GITHUB_REPO env yo\'q' };
  }

  const [owner, repoName] = repo.split('/');
  const octokit = new Octokit({ auth: token });
  const filePath = `tests/generated/${fileName}`;

  try {
    // Fayl avval bormi? (update uchun sha kerak)
    let sha: string | undefined;
    try {
      const { data } = await octokit.repos.getContent({ owner, repo: repoName, path: filePath, ref: branch });
      if (!Array.isArray(data) && 'sha' in data) sha = data.sha;
    } catch {
      // Fayl yo'q — yangi yaratamiz
    }

    const { data } = await octokit.repos.createOrUpdateFileContents({
      owner,
      repo: repoName,
      path: filePath,
      message: commitMessage,
      content: Buffer.from(content).toString('base64'),
      branch,
      ...(sha ? { sha } : {}),
    });

    return {
      success: true,
      url: data.content?.html_url ?? `https://github.com/${repo}/blob/${branch}/${filePath}`,
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
