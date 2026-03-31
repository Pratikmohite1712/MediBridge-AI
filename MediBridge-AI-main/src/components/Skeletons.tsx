const CardSkeleton = ({ lines = 3 }: { lines?: number }) => (
  <div className="health-card animate-pulse p-5">
    <div className="mb-3 flex items-center gap-3">
      <div className="h-11 w-11 rounded-full bg-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-3/4 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted" />
      </div>
    </div>
    {Array.from({ length: lines }).map((_, i) => (
      <div key={i} className="mt-2 h-3 rounded bg-muted" style={{ width: `${85 - i * 15}%` }} />
    ))}
  </div>
);

export const DoctorCardSkeleton = () => <CardSkeleton lines={2} />;
export const AppointmentCardSkeleton = () => (
  <div className="health-card animate-pulse flex items-center justify-between p-4">
    <div className="flex items-center gap-3">
      <div className="h-5 w-5 rounded bg-muted" />
      <div className="space-y-2">
        <div className="h-4 w-32 rounded bg-muted" />
        <div className="h-3 w-48 rounded bg-muted" />
      </div>
    </div>
    <div className="h-8 w-24 rounded-lg bg-muted" />
  </div>
);
export const TimelineSkeleton = () => (
  <div className="relative ml-4 border-l-2 border-border pl-6 space-y-6">
    {[1, 2, 3].map((i) => (
      <div key={i} className="animate-pulse">
        <div className="absolute -left-[7px] h-3 w-3 rounded-full bg-muted" />
        <div className="health-card p-4 space-y-2">
          <div className="h-4 w-2/3 rounded bg-muted" />
          <div className="h-3 w-full rounded bg-muted" />
        </div>
      </div>
    ))}
  </div>
);

export default CardSkeleton;
