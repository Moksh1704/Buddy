import { StatCard, type StatCardProps } from './StatCard';
import { RecentApplications, type RecentApplicationsProps } from './RecentApplications';
import { UpcomingInterviews, type UpcomingInterviewsProps } from './UpcomingInterviews';
import { Hero } from './Hero';
import { TodaysPlan } from './TodaysPlan';
import { BuddyCoach } from './BuddyCoach';

export interface DashboardProps {
  stats: StatCardProps[];
  recentApplications: RecentApplicationsProps;
  upcomingInterviews: UpcomingInterviewsProps;
  className?: string;
}

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

const todaysTasks = [
  {
    id: '1',
    title: 'Apply to Backend Engineer roles',
    description: 'Target companies with 80%+ match',
    completed: false,
    estimatedMinutes: 30,
    priority: 'high' as const,
  },
  {
    id: '2',
    title: 'Practice SQL',
    description: 'Joins and subqueries',
    completed: true,
    estimatedMinutes: 20,
    priority: 'medium' as const,
  },
  {
    id: '3',
    title: 'Update Resume',
    description: 'Add Docker project',
    completed: false,
    estimatedMinutes: 15,
    priority: 'low' as const,
  },
];

const coachInsights = [
  {
    id: '1',
    type: 'success' as const,
    title: 'Resume Improved',
    description: 'Your ATS score increased by 4%.',
  },
  {
    id: '2',
    type: 'tip' as const,
    title: 'Backend Roles',
    description: 'You match several new openings today.',
  },
];

export function Dashboard({
  stats,
  recentApplications,
  upcomingInterviews,
  className,
}: DashboardProps) {
  return (
    <div className={cn('flex flex-col gap-8', className)}>
      <Hero
        userName="Moksha"
        goalCompleted={3}
        goalTarget={5}
      />

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TodaysPlan
            tasks={todaysTasks}
            nextRecommendation="Complete your Backend applications before practising DSA."
          />
        </div>
        <div>
          <BuddyCoach
            insights={coachInsights}
            profileStrength={88}
            topJob={{
              title: 'Backend Engineer',
              company: 'Google',
              match: 91,
            }}
            interviewReminder={{
              company: 'Google',
              daysRemaining: 2,
            }}
          />
        </div>
      </section>

      <section
        aria-label="Key statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {stats.slice(0, 2).map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </section>

      <section
        aria-label="Applications and interviews"
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        <div className="lg:col-span-2">
          <RecentApplications {...recentApplications} />
        </div>
        <div className="lg:col-span-1">
          <UpcomingInterviews {...upcomingInterviews} />
        </div>
      </section>
    </div>
  );
}