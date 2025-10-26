import axios from 'axios';
import * as cheerio from 'cheerio';

export class PortfolioService {
  /**
   * Analyze portfolio website
   */
  static async analyzePortfolio(portfolioUrl: string) {
    try {
      // Fetch the HTML
      const { data: html } = await axios.get(portfolioUrl, {
        timeout: 5000,
        headers: {
          'User-Agent': 'ReferChain-Bot/1.0'
        }
      });

      const $ = cheerio.load(html);

      // Extract information
      const title = $('title').text();
      const metaDescription = $('meta[name="description"]').attr('content') || '';
      
      // Count projects (look for common patterns)
      const projectSections = $('[class*="project"], [id*="project"]').length;
      
      // Extract tech stack mentions
      const bodyText = $('body').text().toLowerCase();
      const techKeywords = [
        'react', 'vue', 'angular', 'node', 'python', 'java', 'typescript',
        'javascript', 'css', 'html', 'mongodb', 'postgresql', 'aws', 'docker'
      ];
      const detectedTech = techKeywords.filter(tech => bodyText.includes(tech));

      // Check for working contact form/links
      const hasContactForm = $('form[action*="contact"]').length > 0;
      const hasEmail = $('a[href^="mailto:"]').length > 0;
      const hasGitHub = $('a[href*="github.com"]').length > 0;
      const hasLinkedIn = $('a[href*="linkedin.com"]').length > 0;

      // Check for responsive design
      const hasViewportMeta = $('meta[name="viewport"]').length > 0;

      // Count images (portfolio usually has project screenshots)
      const imageCount = $('img').length;

      return {
        title,
        description: metaDescription,
        projectCount: projectSections,
        detectedTechnologies: detectedTech,
        hasContactForm,
        hasEmail,
        hasSocialLinks: hasGitHub || hasLinkedIn,
        isResponsive: hasViewportMeta,
        imageCount,
        quality: this.calculatePortfolioScore({
          projectCount: projectSections,
          techCount: detectedTech.length,
          hasContact: hasContactForm || hasEmail,
          hasSocial: hasGitHub || hasLinkedIn,
          isResponsive: hasViewportMeta,
        })
      };
    } catch (error: any) {
      console.error('Portfolio analysis error:', error.message);
      return null;
    }
  }

  /**
   * Calculate portfolio quality score
   */
  static calculatePortfolioScore(data: any): number {
    let score = 0;

    // Has projects (max 4 points)
    score += Math.min(4, data.projectCount * 1);

    // Shows tech skills (max 2 points)
    score += Math.min(2, data.techCount * 0.5);

    // Has contact info (2 points)
    score += data.hasContact ? 2 : 0;

    // Has social links (1 point)
    score += data.hasSocial ? 1 : 0;

    // Responsive design (1 point)
    score += data.isResponsive ? 1 : 0;

    return Math.min(10, Math.round(score)); // Max 10 points
  }
}






