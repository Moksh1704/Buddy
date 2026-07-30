import { StatCard, type StatCardProps } from './StatCard';
import { RecentApplications, type RecentApplicationsProps } from './RecentApplications';
import { UpcomingInterviews, type UpcomingInterviewsProps } from './UpcomingInterviews';
import { Hero, type HeroProps } from './Hero';
import { TodaysPlan, type TodaysPlanProps } from './TodaysPlan';
import { BuddyCoach, type BuddyCoachProps } from './BuddyCoach';

export interface DashboardProps {
  hero: HeroProps;
  todaysPlan: TodaysPlanProps;
  buddyCoach: BuddyCoachProps;
  stats: StatCardProps[];
  recentApplications: RecentApplicationsProps;
  upcomingInterviews: UpcomingInterviewsProps;
  className?: string;
}

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function Dashboard({
  hero,
  todaysPlan,
  buddyCoach,
  stats,
  recentApplications,
  upcomingInterviews,
  className,
}: DashboardProps) {
  return (
    <div className={cn('flex flex-col gap-8', className)}>
      <Hero {...hero} />

      {/*
        Split point is xl (1280px), not lg (1024px). At lg the right column
        (Buddy) would be squeezed to ~1/3 of an already-small 1024-1366px
        laptop viewport, cramping its content. Staying stacked through the
        laptop range and only splitting at xl keeps both cards full-width
        until there's genuinely enough room for a 2:1 split. Desktop (xl+)
        is unchanged.
      */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TodaysPlan {...todaysPlan} />
        </div>
        <div>
          <BuddyCoach {...buddyCoach} />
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

      {/*
        Same reasoning as the section above: UpcomingInterviews has its own
        internal grid that goes to 3 columns at lg (1024px). If this outer
        section also split at lg, that internal grid would be fighting for
        space inside a column that's only ~1/3 of a laptop-width viewport.
        Splitting at xl instead means UpcomingInterviews gets full row width
        through the laptop range, so its own lg breakpoint has room to work.
      */}
      <section
        aria-label="Applications and interviews"
        className="grid grid-cols-1 gap-6 xl:grid-cols-3"
      >
        <div className="xl:col-span-2">
          <RecentApplications {...recentApplications} />
        </div>
        <div className="xl:col-span-1">
          <UpcomingInterviews {...upcomingInterviews} />
        </div>
      </section>
    </div>
  );
}