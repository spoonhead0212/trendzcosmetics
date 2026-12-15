'use client';
import { useAddress } from '@/Hook/tanstackHook/useAddress';
import { useUser } from '@/Hook/tanstackHook/consume';

export default function UserInfoAndAddresses() {
  const { addresses, isLoading: addressLoading } = useAddress();
  const {data: user} = useUser()
  
  // Replace this with your actual user state/hook (e.g., useSession, useUser, etc.)
  // Keeping it fallback-safe so it integrates directly with your existing setup

  return (
    <div className="w-full font-unbounded text-slate-900 space-y-8">
      {/* Section Header */}
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-900">
          Account Overview
        </h2>
        <p className="text-slim font-light text-slate-500 mt-1.5">
          View your personal details and saved delivery locations.
        </p>
      </div>

      {/* Grid Container for Info & Addresses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* User Profile Card */}
        <div className="bg-[#F8F9FA] p-6 rounded-2xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              Personal Information
            </span>
            <span className="text-[9px] font-light uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-200/60 text-slate-700">
              {user?.role}
            </span>
          </div>

          <div className="space-y-3 pt-1">
            <div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">
                Full Name
              </span>
              <p className="text-slim font-light text-slate-900 mt-0.5">
                {user?.name}
              </p>
            </div>

            <div>
              <span className="block text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400">
                Email Address
              </span>
              <p className="text-slim font-light text-slate-900 mt-0.5">
                {user?.email}
              </p>
            </div>
          </div>
        </div>

        {/* Saved Addresses Summary Card */}
        <div className="bg-[#F8F9FA] p-6 rounded-2xl border border-slate-200 space-y-4 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-700">
              Saved Locations
            </span>
            <span className="text-[9px] font-light text-slate-500">
              {addresses?.length || 0} Saved
            </span>
          </div>

          {addressLoading ? (
            <div className="text-slim font-light text-slate-400 py-6 text-center uppercase tracking-wider">
              Loading addresses...
            </div>
          ) : addresses && addresses.length > 0 ? (
            <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
              {addresses.map((addr: any) => (
                <div
                  key={addr._id}
                  className="bg-white p-3 rounded-xl border border-slate-200/80 flex items-start justify-between gap-3 text-slim font-light"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-900 uppercase tracking-wider">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="text-[8px] uppercase tracking-wider bg-slate-900 text-white px-1.5 py-0.5 rounded">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 text-xs truncate max-w-[220px]">
                      {addr.street}, {addr.city}, {addr.state}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-slim font-light text-slate-400 py-6 text-center">
              No addresses saved yet.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}