import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create Plans
  console.log('Creating subscription plans...');
  const freePlan = await prisma.plan.upsert({
    where: { name: 'free' },
    update: {},
    create: {
      name: 'free',
      displayName: 'Free Plan',
      description: 'Get started with basic AI readiness assessment',
      priceMonthly: 0,
      features: {
        assessments: 'Limited to 1 per month',
        pdfType: '1-page summary report',
        benchmarking: false,
        trendAnalysis: false,
        teamMembers: 1,
        customBranding: false,
        apiAccess: false,
      },
      limits: {
        assessmentsPerMonth: 1,
        pdfsPerDay: 3,
        teamMembers: 1,
      },
    },
  });

  const proPlan = await prisma.plan.upsert({
    where: { name: 'pro' },
    update: {},
    create: {
      name: 'pro',
      displayName: 'Pro Plan',
      description: 'Enhanced features for growing teams',
      priceMonthly: 99,
      features: {
        assessments: 'Unlimited assessments',
        pdfType: '5-page enhanced report',
        benchmarking: true,
        trendAnalysis: true,
        teamMembers: 5,
        customBranding: false,
        apiAccess: false,
      },
      limits: {
        assessmentsPerMonth: -1, // unlimited
        pdfsPerDay: 20,
        teamMembers: 5,
      },
    },
  });

  const ctoPlan = await prisma.plan.upsert({
    where: { name: 'cto' },
    update: {},
    create: {
      name: 'cto',
      displayName: 'CTO Plan',
      description: 'Enterprise-grade features and support',
      priceMonthly: 299,
      features: {
        assessments: 'Unlimited assessments',
        pdfType: 'Enterprise report with custom branding',
        benchmarking: true,
        trendAnalysis: true,
        teamMembers: -1, // unlimited
        customBranding: true,
        apiAccess: true,
      },
      limits: {
        assessmentsPerMonth: -1, // unlimited
        pdfsPerDay: -1, // unlimited
        teamMembers: -1, // unlimited
      },
    },
  });

  console.log('✅ Plans created:', { freePlan: freePlan.id, proPlan: proPlan.id, ctoPlan: ctoPlan.id });

  // Create Assessment Questions
  console.log('Creating assessment questions...');

  const questions = [
    // STRATEGY (Pillar 1) - 3 questions
    {
      pillar: 'strategy',
      questionText: 'Does your organization have a documented AI strategy or roadmap?',
      questionOrder: 1,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'A clear AI strategy demonstrates leadership commitment and provides direction for AI initiatives.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No AI strategy',
          2: 'Informal discussions only',
          3: 'Strategy in development',
          4: 'Documented but not widely adopted',
          5: 'Comprehensive strategy actively executed',
        },
      },
    },
    {
      pillar: 'strategy',
      questionText: 'How involved is executive leadership in AI initiatives?',
      questionOrder: 2,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Executive buy-in is critical for resource allocation and organizational change.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No executive involvement',
          2: 'Minimal awareness',
          3: 'Supportive but not actively engaged',
          4: 'Regularly engaged',
          5: 'Champions and drives AI adoption',
        },
      },
    },
    {
      pillar: 'strategy',
      questionText: 'Have you identified and prioritized specific AI use cases?',
      questionOrder: 3,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Prioritized use cases help focus resources on high-impact AI applications.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No use cases identified',
          2: 'Brainstorming stage',
          3: 'Use cases identified but not prioritized',
          4: 'Prioritized list exists',
          5: 'Active roadmap with ongoing execution',
        },
      },
    },

    // DATA (Pillar 2) - 3 questions
    {
      pillar: 'data',
      questionText: 'How would you rate the quality and organization of your data?',
      questionOrder: 4,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'High-quality, well-organized data is essential for effective AI/ML models.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'Siloed, inconsistent, low quality',
          2: 'Some organization but many gaps',
          3: 'Moderately organized',
          4: 'Well-organized with data governance',
          5: 'Centralized, high-quality, governed',
        },
      },
    },
    {
      pillar: 'data',
      questionText: 'Do you have data privacy and security measures in place for AI?',
      questionOrder: 5,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Data privacy and security are non-negotiable for responsible AI deployment.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No formal measures',
          2: 'Basic security only',
          3: 'Adequate privacy controls',
          4: 'Strong privacy and security practices',
          5: 'Industry-leading data protection',
        },
      },
    },
    {
      pillar: 'data',
      questionText: 'Is your data accessible and prepared for AI/ML use?',
      questionOrder: 6,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Data accessibility and preparation significantly impact AI project timelines.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'Data is inaccessible or unusable',
          2: 'Requires significant cleanup',
          3: 'Partially ready',
          4: 'Mostly ready with pipelines in place',
          5: 'AI-ready data infrastructure',
        },
      },
    },

    // INFRASTRUCTURE (Pillar 3) - 3 questions
    {
      pillar: 'infrastructure',
      questionText: 'What is your current technical infrastructure for AI/ML?',
      questionOrder: 7,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Adequate infrastructure supports model training, deployment, and scaling.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No AI infrastructure',
          2: 'Minimal cloud or on-prem resources',
          3: 'Basic AI tools available',
          4: 'Dedicated AI infrastructure',
          5: 'Enterprise AI platform with MLOps',
        },
      },
    },
    {
      pillar: 'infrastructure',
      questionText: 'How scalable is your infrastructure for AI workloads?',
      questionOrder: 8,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Scalability ensures AI solutions can grow with business needs.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'Not scalable',
          2: 'Limited scalability',
          3: 'Moderately scalable',
          4: 'Highly scalable',
          5: 'Auto-scaling AI infrastructure',
        },
      },
    },
    {
      pillar: 'infrastructure',
      questionText: 'Do you have AI/ML tools and platforms in place?',
      questionOrder: 9,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Modern AI tools accelerate development and deployment cycles.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No AI tools',
          2: 'Basic tools only',
          3: 'Some specialized tools',
          4: 'Comprehensive toolset',
          5: 'Enterprise AI platform suite',
        },
      },
    },

    // GOVERNANCE (Pillar 4) - 3 questions
    {
      pillar: 'governance',
      questionText: 'Do you have AI ethics guidelines or policies?',
      questionOrder: 10,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Ethical guidelines ensure responsible and trustworthy AI deployment.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No ethics guidelines',
          2: 'Informal discussions only',
          3: 'Guidelines in development',
          4: 'Documented policies',
          5: 'Comprehensive governance framework',
        },
      },
    },
    {
      pillar: 'governance',
      questionText: 'How do you validate and monitor AI model performance?',
      questionOrder: 11,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Continuous validation prevents model drift and ensures accuracy.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No validation process',
          2: 'Ad-hoc testing',
          3: 'Basic validation procedures',
          4: 'Regular monitoring in place',
          5: 'Automated validation and monitoring',
        },
      },
    },
    {
      pillar: 'governance',
      questionText: 'Do you have processes for AI risk management?',
      questionOrder: 12,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Risk management identifies and mitigates potential AI-related issues.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No risk management',
          2: 'Reactive approach only',
          3: 'Basic risk identification',
          4: 'Proactive risk management',
          5: 'Comprehensive risk framework',
        },
      },
    },

    // TALENT & CULTURE (Pillar 5) - 3 questions
    {
      pillar: 'talent_culture',
      questionText: 'What is the AI skill level of your team?',
      questionOrder: 13,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Skilled teams are essential for successful AI implementation.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No AI expertise',
          2: 'Minimal AI knowledge',
          3: 'Some team members with AI skills',
          4: 'Dedicated AI team',
          5: 'World-class AI talent',
        },
      },
    },
    {
      pillar: 'talent_culture',
      questionText: 'Do you provide AI training and upskilling programs?',
      questionOrder: 14,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Ongoing training keeps teams current with rapidly evolving AI capabilities.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No training programs',
          2: 'Occasional workshops',
          3: 'Regular training available',
          4: 'Comprehensive upskilling program',
          5: 'Continuous learning culture',
        },
      },
    },
    {
      pillar: 'talent_culture',
      questionText: 'How would you describe your organizational culture toward innovation?',
      questionOrder: 15,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Innovation culture encourages experimentation and AI adoption.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'Risk-averse, resistant to change',
          2: 'Cautious about new technology',
          3: 'Open to innovation',
          4: 'Encourages experimentation',
          5: 'Innovation-driven culture',
        },
      },
    },

    // USE CASE READINESS (Pillar 6) - 3 questions
    {
      pillar: 'use_case_readiness',
      questionText: 'Have you run AI pilots or proof-of-concepts?',
      questionOrder: 16,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'Pilots validate AI feasibility and build organizational confidence.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No pilots conducted',
          2: 'Planning stage',
          3: 'One or two pilots completed',
          4: 'Multiple successful pilots',
          5: 'AI in production use',
        },
      },
    },
    {
      pillar: 'use_case_readiness',
      questionText: 'How do you measure ROI for AI initiatives?',
      questionOrder: 17,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'ROI measurement ensures AI investments deliver business value.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No ROI measurement',
          2: 'Informal assessment',
          3: 'Basic metrics tracking',
          4: 'Comprehensive ROI analysis',
          5: 'Continuous value optimization',
        },
      },
    },
    {
      pillar: 'use_case_readiness',
      questionText: 'What is your MLOps maturity (deployment and monitoring)?',
      questionOrder: 18,
      weight: 1.0,
      answerType: 'rating',
      helpText: 'MLOps maturity enables reliable, scalable AI deployments.',
      answerOptions: {
        scale: [1, 2, 3, 4, 5],
        labels: {
          1: 'No MLOps practices',
          2: 'Manual deployment processes',
          3: 'Basic CI/CD for models',
          4: 'Automated MLOps pipeline',
          5: 'Enterprise MLOps platform',
        },
      },
    },
  ];

  for (const question of questions) {
    // Try to find existing question by question text
    const existing = await prisma.assessmentQuestion.findFirst({
      where: { questionOrder: question.questionOrder },
    });

    if (existing) {
      // Update existing question
      await prisma.assessmentQuestion.update({
        where: { id: existing.id },
        data: question,
      });
    } else {
      // Create new question
      await prisma.assessmentQuestion.create({
        data: question,
      });
    }
  }

  console.log(`✅ Created ${questions.length} assessment questions`);

  // Create a demo admin user (optional, for testing)
  const demoAdminEmail = 'admin@haiec.com';
  const demoAdmin = await prisma.user.upsert({
    where: { email: demoAdminEmail },
    update: {},
    create: {
      email: demoAdminEmail,
      passwordHash: await hash('Admin123!', 12),
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      emailVerified: true,
    },
  });

  console.log('✅ Created demo admin user:', demoAdmin.email);

  // Create demo organization
  const demoOrg = await prisma.organization.create({
    data: {
      name: 'HAIEC Demo Organization',
      industry: 'Technology',
      companySize: '51-200',
      country: 'United States',
      website: 'https://haiec.com',
    },
  });

  console.log('✅ Created demo organization:', demoOrg.id);

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
