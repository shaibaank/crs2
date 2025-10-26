import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const SKILLS = [
  'React',
  'Node.js',
  'TypeScript',
  'Python',
  'Java',
  'Go',
  'Kubernetes',
  'AWS',
  'Docker',
  'PostgreSQL',
  'MongoDB',
  'GraphQL',
  'REST API',
  'Machine Learning',
  'Data Science',
];

const COMPANIES = [
  'Google',
  'Microsoft',
  'Amazon',
  'Meta',
  'Apple',
  'Netflix',
  'Uber',
  'Airbnb',
  'Stripe',
  'Coinbase',
];

const ROLES = [
  'Software Engineer',
  'Senior Software Engineer',
  'Product Manager',
  'Data Scientist',
  'ML Engineer',
  'DevOps Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
];

const BATCHES = ['2018', '2019', '2020', '2021', '2022', '2023'];

async function main() {
  console.log('🌱 Seeding database...');

  // Clear existing data
  await prisma.auditLog.deleteMany();
  await prisma.trustEvent.deleteMany();
  await prisma.matchCache.deleteMany();
  await prisma.referral.deleteMany();
  await prisma.mentorshipRequest.deleteMany();
  await prisma.job.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.alumniProfile.deleteMany();
  await prisma.employerProfile.deleteMany();
  await prisma.user.deleteMany();

  // Create Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@referchain.demo',
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
    },
  });
  console.log('✅ Created admin user');

  // Create Alumni (20)
  const alumniData = [];
  for (let i = 0; i < 20; i++) {
    const firstName = `Alumni${i + 1}`;
    const lastName = 'Demo';
    const company = COMPANIES[i % COMPANIES.length];
    const role = ROLES[i % ROLES.length];
    const batch = BATCHES[i % BATCHES.length];
    const skillCount = Math.floor(Math.random() * 5) + 3;
    const skills = [...SKILLS].sort(() => 0.5 - Math.random()).slice(0, skillCount);

    const alumni = await prisma.user.create({
      data: {
        email: `alumni${i + 1}@referchain.demo`,
        firstName,
        lastName,
        role: 'ALUMNI',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=alumni${i}`,
        alumniProfile: {
          create: {
            company,
            role,
            batch,
            skills,
            university: 'Tech University',
            major: 'Computer Science',
            graduationYear: parseInt(batch),
            yearsExperience: new Date().getFullYear() - parseInt(batch),
            verified: i < 15, // First 15 are verified
            trustScore: 50 + Math.floor(Math.random() * 50),
            available: i < 18, // Most are available
            maxMentees: 5,
            bio: `Experienced ${role} at ${company}. Happy to help students break into tech!`,
            linkedinUrl: `https://linkedin.com/in/alumni${i}`,
          },
        },
      },
      include: {
        alumniProfile: true,
      },
    });
    alumniData.push(alumni);
  }
  console.log('✅ Created 20 alumni');

  // Create Students (15)
  const studentData = [];
  for (let i = 0; i < 15; i++) {
    const firstName = `Student${i + 1}`;
    const lastName = 'Demo';
    const batch = BATCHES[Math.floor(Math.random() * 3) + 3]; // Recent batches
    const skillCount = Math.floor(Math.random() * 4) + 2;
    const skills = [...SKILLS].sort(() => 0.5 - Math.random()).slice(0, skillCount);
    const targetCompanies = [...COMPANIES].sort(() => 0.5 - Math.random()).slice(0, 3);
    const targetRoles = [...ROLES].sort(() => 0.5 - Math.random()).slice(0, 2);

    const student = await prisma.user.create({
      data: {
        email: `student${i + 1}@referchain.demo`,
        firstName,
        lastName,
        role: 'STUDENT',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=student${i}`,
        studentProfile: {
          create: {
            university: 'Tech University',
            major: 'Computer Science',
            batch,
            graduationYear: parseInt(batch),
            skills,
            targetCompanies,
            targetRoles,
            resumeUrl: `https://example.com/resumes/student${i}.pdf`,
            portfolioUrl: `https://student${i}.dev`,
            linkedinUrl: `https://linkedin.com/in/student${i}`,
            githubUrl: `https://github.com/student${i}`,
            bio: `CS student passionate about ${skills.slice(0, 2).join(' and ')}. Looking for opportunities in ${targetRoles[0]}.`,
          },
        },
      },
      include: {
        studentProfile: true,
      },
    });
    studentData.push(student);
  }
  console.log('✅ Created 15 students');

  // Create Employers (3)
  const employerData = [];
  for (let i = 0; i < 3; i++) {
    const employer = await prisma.user.create({
      data: {
        email: `employer${i + 1}@referchain.demo`,
        firstName: `Employer${i + 1}`,
        lastName: 'Demo',
        role: 'EMPLOYER',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=employer${i}`,
        employerProfile: {
          create: {
            company: COMPANIES[i],
            role: 'Hiring Manager',
            verified: true,
          },
        },
      },
    });
    employerData.push(employer);
  }
  console.log('✅ Created 3 employers');

  // Create Jobs (20)
  const jobData = [];
  for (let i = 0; i < 20; i++) {
    const company = COMPANIES[i % COMPANIES.length];
    const role = ROLES[i % ROLES.length];
    const requirements = [...SKILLS].sort(() => 0.5 - Math.random()).slice(0, 5);
    const types = ['Full-time', 'Internship', 'Contract'];
    const type = types[i % types.length];

    const job = await prisma.job.create({
      data: {
        title: role,
        company,
        location: i % 2 === 0 ? 'Remote' : 'San Francisco, CA',
        description: `We are looking for a talented ${role} to join our team at ${company}. You'll work on cutting-edge projects and collaborate with world-class engineers.`,
        requirements,
        salary: type === 'Internship' ? '$8k-12k/month' : '$120k-200k/year',
        type,
        applyUrl: `https://${company.toLowerCase()}.com/careers/${i}`,
        active: i < 18, // Most are active
      },
    });
    jobData.push(job);
  }
  console.log('✅ Created 20 jobs');

  // Create Mentorship Requests (12)
  const statuses: any[] = ['REQUESTED', 'ACCEPTED', 'SCHEDULED', 'COMPLETED', 'DECLINED'];
  for (let i = 0; i < 12; i++) {
    const student = studentData[i % studentData.length];
    const alumni = alumniData[i % alumniData.length];
    const status = statuses[i % statuses.length];

    const request = await prisma.mentorshipRequest.create({
      data: {
        studentId: student.id,
        alumniId: alumni.id,
        targetCompany: alumni.alumniProfile?.company,
        targetRole: alumni.alumniProfile?.role,
        message: `Hi! I'm interested in ${alumni.alumniProfile?.role} at ${alumni.alumniProfile?.company}. Would love to learn about your journey!`,
        status,
        proposedSlots: [
          new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        ],
        ...(status === 'SCHEDULED' && {
          scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          meetingUrl: 'https://meet.google.com/abc-defg-hij',
        }),
        ...(status === 'COMPLETED' && {
          studentRating: 5,
          alumniRating: 5,
          studentFeedback: 'Very helpful session! Learned a lot.',
          alumniFeedback: 'Great conversation with a motivated student.',
        }),
      },
    });
  }
  console.log('✅ Created 12 mentorship requests');

  // Create Referrals (18 with varied states)
  const referralStatuses: any[] = [
    'PENDING',
    'ACCEPTED',
    'ISSUED',
    'INTERVIEW_SCHEDULED',
    'OFFER_RECEIVED',
    'HIRED',
    'REJECTED',
  ];

  for (let i = 0; i < 18; i++) {
    const student = studentData[i % studentData.length];
    const alumni = alumniData[i % alumniData.length];
    const job = jobData[i % jobData.length];
    const status = referralStatuses[i % referralStatuses.length];

    const referral = await prisma.referral.create({
      data: {
        studentId: student.id,
        alumniId: alumni.id,
        jobId: job.id,
        status,
        token: `token_${i}_${Date.now()}`,
        tokenUsed: status !== 'PENDING' && status !== 'ACCEPTED',
        message: 'Strong candidate with relevant skills and experience.',
        resumeUrl: student.studentProfile?.resumeUrl,
        ...(status === 'INTERVIEW_SCHEDULED' && {
          interviewDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        }),
        ...(status === 'OFFER_RECEIVED' && {
          offerDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        }),
        ...(status === 'HIRED' && {
          hireDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        }),
      },
    });

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: alumni.id,
        referralId: referral.id,
        action: 'REFERRAL_CREATED',
        metadata: { jobId: job.id },
      },
    });

    // Create trust events for successful referrals
    if (status === 'HIRED') {
      await prisma.trustEvent.create({
        data: {
          userId: alumni.id,
          type: 'REFERRAL_HIRED',
          scoreChange: 20,
          description: 'Referral resulted in hire',
          metadata: { referralId: referral.id },
        },
      });
    }
  }
  console.log('✅ Created 18 referrals');

  // Create Trust Events for top alumni
  for (let i = 0; i < 10; i++) {
    const alumni = alumniData[i];
    await prisma.trustEvent.create({
      data: {
        userId: alumni.id,
        type: 'POSITIVE_FEEDBACK',
        scoreChange: 10,
        description: 'Received positive feedback from student',
      },
    });
  }
  console.log('✅ Created trust events');

  console.log('\n🎉 Seed completed!');
  console.log('\n📋 Demo Accounts:');
  console.log('Admin: admin@referchain.demo');
  console.log('Student: student1@referchain.demo');
  console.log('Alumni: alumni1@referchain.demo');
  console.log('Employer: employer1@referchain.demo');
  console.log('\n💡 Use /api/auth/demo-login with role parameter for quick access\n');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });






