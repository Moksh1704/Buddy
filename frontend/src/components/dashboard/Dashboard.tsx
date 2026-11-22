import { StatCard, type StatCardProps } from "./StatCard";
import { RecentApplications, type RecentApplicationsProps } from "./RecentApplications";
import { UpcomingInterviews, type UpcomingInterviewsProps } from "./UpcomingInterviews";
import { Hero, type HeroProps } from "./Hero";
import { BuddyCoach, type BuddyCoachProps } from "./BuddyCoach";

export interface DashboardProps {
  hero: HeroProps;
  buddyCoach: BuddyCoachProps;
  stats: StatCardProps[];
  recentApplications: RecentApplicationsProps;
  upcomingInterviews: UpcomingInterviewsProps;
  className?: string;
}

function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function Dashboard({
  hero,
  buddyCoach,
  stats,
  recentApplications,
  upcomingInterviews,
  className,
}: DashboardProps) {
  return (
    <div className={cn("flex flex-col gap-6", className)}>
      {/* 1. Hero Welcome & Dynamic AI Status */}
      <Hero {...hero} />

      {/* 2. Key Metrics Row - 4 Live Stat Cards */}
      <section
        aria-label="Key statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </section>

      {/* 3. Main Split: Recent Applications (2 cols) & Upcoming Interviews + Buddy Coach (1 col) */}
      <section
        aria-label="Applications and activity"
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        <div className="lg:col-span-2">
          <RecentApplications {...recentApplications} />
        </div>
        <div className="flex flex-col gap-6 lg:col-span-1">
          <UpcomingInterviews {...upcomingInterviews} />
          <BuddyCoach {...buddyCoach} />
        </div>
      </section>
    </div>
  );
}
