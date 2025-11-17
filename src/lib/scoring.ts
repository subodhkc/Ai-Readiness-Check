/**
 * AI Readiness Scoring Algorithm
 *
 * Calculates overall readiness score and pillar scores based on assessment responses
 */

export interface AssessmentResponse {
  questionId: string;
  answerValue: number;
  pillar: string;
  weight: number;
}

export interface PillarScore {
  pillar: string;
  score: number;
  maxScore: number;
  percentage: number;
  category: 'critical' | 'needs_improvement' | 'good' | 'excellent';
}

export interface ReadinessScore {
  overallScore: number;
  readinessCategory: 'starter' | 'ready' | 'advanced' | 'leader';
  pillarScores: Record<string, PillarScore>;
  riskHotspots: string[];
  executiveTakeaways: string[];
  recommendedActions: string[];
}

const PILLAR_NAMES: Record<string, string> = {
  strategy: 'Strategy & Vision',
  data: 'Data Foundation',
  infrastructure: 'Technical Infrastructure',
  governance: 'Governance & Ethics',
  talent_culture: 'Talent & Culture',
  use_case_readiness: 'Use Case Readiness',
};

/**
 * Calculate assessment score from responses
 */
export function calculateScore(responses: AssessmentResponse[]): ReadinessScore {
  // Group responses by pillar
  const pillarGroups = responses.reduce((acc, response) => {
    if (!acc[response.pillar]) {
      acc[response.pillar] = [];
    }
    acc[response.pillar].push(response);
    return acc;
  }, {} as Record<string, AssessmentResponse[]>);

  // Calculate pillar scores
  const pillarScores: Record<string, PillarScore> = {};
  let totalWeightedScore = 0;
  let totalWeight = 0;

  for (const [pillar, pillarResponses] of Object.entries(pillarGroups)) {
    const pillarScore = calculatePillarScore(pillar, pillarResponses);
    pillarScores[pillar] = pillarScore;

    // Add to overall weighted score
    totalWeightedScore += pillarScore.score;
    totalWeight += pillarScore.maxScore;
  }

  // Calculate overall score (0-100)
  const overallScore = totalWeight > 0 ? (totalWeightedScore / totalWeight) * 100 : 0;

  // Determine readiness category
  const readinessCategory = getReadinessCategory(overallScore);

  // Identify risk hotspots (pillars scoring below 60%)
  const riskHotspots = Object.entries(pillarScores)
    .filter(([_, score]) => score.percentage < 60)
    .map(([pillar, _]) => PILLAR_NAMES[pillar] || pillar);

  // Generate executive takeaways
  const executiveTakeaways = generateExecutiveTakeaways(overallScore, pillarScores);

  // Generate recommended actions
  const recommendedActions = generateRecommendedActions(pillarScores, readinessCategory);

  return {
    overallScore: Math.round(overallScore * 100) / 100,
    readinessCategory,
    pillarScores,
    riskHotspots,
    executiveTakeaways,
    recommendedActions,
  };
}

/**
 * Calculate score for a single pillar
 */
function calculatePillarScore(pillar: string, responses: AssessmentResponse[]): PillarScore {
  let totalScore = 0;
  let totalWeight = 0;

  for (const response of responses) {
    totalScore += response.answerValue * response.weight;
    totalWeight += 5 * response.weight; // Max value is 5
  }

  const percentage = totalWeight > 0 ? (totalScore / totalWeight) * 100 : 0;

  return {
    pillar,
    score: totalScore,
    maxScore: totalWeight,
    percentage: Math.round(percentage * 100) / 100,
    category: getScoreCategory(percentage),
  };
}

/**
 * Get score category based on percentage
 */
function getScoreCategory(percentage: number): 'critical' | 'needs_improvement' | 'good' | 'excellent' {
  if (percentage >= 80) return 'excellent';
  if (percentage >= 65) return 'good';
  if (percentage >= 45) return 'needs_improvement';
  return 'critical';
}

/**
 * Get overall readiness category
 */
function getReadinessCategory(overallScore: number): 'starter' | 'ready' | 'advanced' | 'leader' {
  if (overallScore >= 80) return 'leader';
  if (overallScore >= 65) return 'advanced';
  if (overallScore >= 45) return 'ready';
  return 'starter';
}

/**
 * Generate executive takeaways based on scores
 */
function generateExecutiveTakeaways(overallScore: number, pillarScores: Record<string, PillarScore>): string[] {
  const takeaways: string[] = [];

  // Overall readiness takeaway
  if (overallScore >= 80) {
    takeaways.push('Your organization demonstrates strong AI readiness across all dimensions.');
  } else if (overallScore >= 65) {
    takeaways.push('Your organization is well-positioned for AI adoption with some areas for improvement.');
  } else if (overallScore >= 45) {
    takeaways.push('Your organization has foundational AI capabilities but requires focused development in key areas.');
  } else {
    takeaways.push('Your organization is in the early stages of AI readiness and would benefit from a structured transformation roadmap.');
  }

  // Strongest pillar
  const sortedPillars = Object.entries(pillarScores).sort((a, b) => b[1].percentage - a[1].percentage);
  const strongest = sortedPillars[0];
  if (strongest && strongest[1].percentage >= 70) {
    takeaways.push(`Your ${PILLAR_NAMES[strongest[0]]} is a key strength, scoring ${Math.round(strongest[1].percentage)}%.`);
  }

  // Weakest pillar
  const weakest = sortedPillars[sortedPillars.length - 1];
  if (weakest && weakest[1].percentage < 60) {
    takeaways.push(`${PILLAR_NAMES[weakest[0]]} requires immediate attention, currently at ${Math.round(weakest[1].percentage)}%.`);
  }

  return takeaways;
}

/**
 * Generate recommended actions based on pillar scores
 */
function generateRecommendedActions(
  pillarScores: Record<string, PillarScore>,
  readinessCategory: string
): string[] {
  const actions: string[] = [];

  // Strategy recommendations
  if (pillarScores.strategy && pillarScores.strategy.percentage < 65) {
    actions.push('Develop a comprehensive AI strategy with executive sponsorship and clear use case prioritization.');
  }

  // Data recommendations
  if (pillarScores.data && pillarScores.data.percentage < 65) {
    actions.push('Invest in data quality, governance, and accessibility to create an AI-ready data foundation.');
  }

  // Infrastructure recommendations
  if (pillarScores.infrastructure && pillarScores.infrastructure.percentage < 65) {
    actions.push('Upgrade technical infrastructure with cloud resources, AI tools, and scalable architecture.');
  }

  // Governance recommendations
  if (pillarScores.governance && pillarScores.governance.percentage < 65) {
    actions.push('Establish AI ethics guidelines, validation processes, and risk management frameworks.');
  }

  // Talent recommendations
  if (pillarScores.talent_culture && pillarScores.talent_culture.percentage < 65) {
    actions.push('Build AI talent through hiring, training programs, and fostering an innovation culture.');
  }

  // Use case recommendations
  if (pillarScores.use_case_readiness && pillarScores.use_case_readiness.percentage < 65) {
    actions.push('Launch AI pilots, measure ROI, and develop MLOps capabilities for production deployment.');
  }

  // Category-specific recommendations
  if (readinessCategory === 'starter') {
    actions.push('Consider engaging with AI consultants to accelerate your transformation journey.');
  } else if (readinessCategory === 'leader') {
    actions.push('Share your AI best practices across the organization and consider advanced AI capabilities like generative AI.');
  }

  return actions.slice(0, 5); // Return top 5 actions
}

/**
 * Get color code for score category (for UI)
 */
export function getScoreCategoryColor(category: string): string {
  switch (category) {
    case 'excellent':
      return 'text-green-600';
    case 'good':
      return 'text-blue-600';
    case 'needs_improvement':
      return 'text-yellow-600';
    case 'critical':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
}

/**
 * Get badge color for readiness category (for UI)
 */
export function getReadinessCategoryBadge(category: string): {
  label: string;
  color: string;
} {
  switch (category) {
    case 'leader':
      return { label: 'AI Leader', color: 'bg-green-100 text-green-800' };
    case 'advanced':
      return { label: 'Advanced', color: 'bg-blue-100 text-blue-800' };
    case 'ready':
      return { label: 'Ready', color: 'bg-yellow-100 text-yellow-800' };
    case 'starter':
      return { label: 'Starter', color: 'bg-gray-100 text-gray-800' };
    default:
      return { label: 'Unknown', color: 'bg-gray-100 text-gray-800' };
  }
}
