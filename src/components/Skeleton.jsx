import React from 'react';

export const EventCardSkeleton = () => {
  return (
    <div className="rounded-2xl border border-slate-200/50 dark:border-slate-800/50 bg-white dark:bg-slate-900/50 overflow-hidden shadow-sm flex flex-col h-full animate-pulse">
      {/* Cover Image Area */}
      <div className="h-48 w-full bg-slate-200 dark:bg-slate-850" />

      {/* Content Area */}
      <div className="p-5 flex-grow flex flex-col gap-3">
        {/* Category & Date Row */}
        <div className="flex justify-between items-center">
          <div className="h-5 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg" />
          <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        </div>

        {/* Title */}
        <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-md mt-1" />
        <div className="h-4 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-md" />

        {/* Info Rows */}
        <div className="space-y-2 mt-4">
          <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
          <div className="h-4 w-5/6 bg-slate-200 dark:bg-slate-800 rounded-md" />
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100 dark:border-slate-800/60 my-2" />

        {/* Footer Row (Organizer & Attendees placeholder) */}
        <div className="flex justify-between items-center mt-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-4 w-16 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
          <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded-md" />
        </div>
      </div>
    </div>
  );
};

export const EventDetailSkeleton = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
      <div className="h-8 w-24 bg-slate-200 dark:bg-slate-800 rounded-md mb-6" />

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="h-96 w-full bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-8 w-1/2 bg-slate-200 dark:bg-slate-800 rounded-md" />
          <div className="space-y-2">
            <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded-md" />
            <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-md" />
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="h-72 w-full bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          <div className="h-48 w-full bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        </div>
      </div>
    </div>
  );
};
