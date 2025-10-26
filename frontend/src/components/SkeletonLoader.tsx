import React from 'react';

export function MatchCardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="flex items-start space-x-4">
        <div className="w-16 h-16 rounded-full skeleton" />
        <div className="flex-1 space-y-3">
          <div className="h-5 skeleton w-1/3" />
          <div className="h-4 skeleton w-1/2" />
          <div className="h-16 skeleton w-full" />
          <div className="flex gap-2">
            <div className="h-10 skeleton flex-1" />
            <div className="h-10 skeleton w-24" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function RequestCardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="flex items-start space-x-4">
        <div className="w-12 h-12 rounded-full skeleton" />
        <div className="flex-1 space-y-2">
          <div className="h-5 skeleton w-1/3" />
          <div className="h-4 skeleton w-1/2" />
          <div className="h-12 skeleton w-full mt-3" />
        </div>
        <div className="h-6 skeleton w-20" />
      </div>
    </div>
  );
}

export function DashboardCardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="space-y-2">
        <div className="h-4 skeleton w-1/3" />
        <div className="h-8 skeleton w-1/2" />
      </div>
    </div>
  );
}






