import axios from 'axios';

const GITHUB_TOKEN = process.env.GITHUB_TOKEN; // Optional, increases rate limit

export class GitHubService {
  /**
   * Extract username from GitHub URL
   */
  static extractUsername(githubUrl: string): string | null {
    const match = githubUrl.match(/github\.com\/([^\/]+)/);
    return match ? match[1] : null;
  }

  /**
   * Fetch user's GitHub profile and statistics
   */
  static async fetchGitHubProfile(githubUrl: string) {
    try {
      const username = this.extractUsername(githubUrl);
      if (!username) return null;

      const headers = GITHUB_TOKEN 
        ? { Authorization: `Bearer ${GITHUB_TOKEN}` }
        : {};

      // 1. Get user profile
      const { data: user } = await axios.get(
        `https://api.github.com/users/${username}`,
        { headers }
      );

      // 2. Get repositories
      const { data: repos } = await axios.get(
        `https://api.github.com/users/${username}/repos?sort=updated&per_page=10`,
        { headers }
      );

      // 3. Get contribution activity (this year)
      const { data: events } = await axios.get(
        `https://api.github.com/users/${username}/events/public?per_page=100`,
        { headers }
      );

      // Calculate statistics
      const totalStars = repos.reduce((sum: number, r: any) => sum + r.stargazers_count, 0);
      const totalForks = repos.reduce((sum: number, r: any) => sum + r.forks_count, 0);
      const languages = [...new Set(repos.map((r: any) => r.language).filter(Boolean))];
      
      // Count commits in last 6 months
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      const recentCommits = events.filter((e: any) => 
        e.type === 'PushEvent' && new Date(e.created_at) > sixMonthsAgo
      ).length;

      // Get top projects (by stars)
      const topProjects = repos
        .sort((a: any, b: any) => b.stargazers_count - a.stargazers_count)
        .slice(0, 5)
        .map((r: any) => ({
          name: r.name,
          description: r.description,
          stars: r.stargazers_count,
          forks: r.forks_count,
          language: r.language,
          url: r.html_url,
          topics: r.topics || [],
          lastUpdated: r.updated_at,
        }));

      return {
        username: user.login,
        name: user.name,
        bio: user.bio,
        followers: user.followers,
        following: user.following,
        publicRepos: user.public_repos,
        totalStars,
        totalForks,
        languages,
        recentCommits,
        topProjects,
        accountAge: Math.floor(
          (Date.now() - new Date(user.created_at).getTime()) / (1000 * 60 * 60 * 24 * 365)
        ), // in years
        lastActive: events[0]?.created_at || null,
      };
    } catch (error: any) {
      console.error('GitHub API error:', error.message);
      return null;
    }
  }

  /**
   * Calculate GitHub activity score
   */
  static calculateGitHubScore(profile: any): number {
    if (!profile) return 0;

    let score = 0;

    // Account age (max 2 points)
    score += Math.min(2, profile.accountAge * 0.5);

    // Public repos (max 3 points)
    score += Math.min(3, profile.publicRepos * 0.2);

    // Stars received (max 3 points)
    score += Math.min(3, profile.totalStars * 0.1);

    // Recent activity (max 4 points)
    score += Math.min(4, profile.recentCommits * 0.1);

    // Followers (max 2 points)
    score += Math.min(2, profile.followers * 0.05);

    // Language diversity (max 1 point)
    score += Math.min(1, profile.languages.length * 0.2);

    return Math.min(15, Math.round(score)); // Max 15 points (matches scoring rubric)
  }
}






