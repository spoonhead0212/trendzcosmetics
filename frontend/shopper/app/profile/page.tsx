'use client';

import React, { useState } from 'react';
import { User, Lock, MapPin, CircleUserRound, UserPen, LogOut } from 'lucide-react';
import EditProfileForm from '@/components/profileComponents/editProfileForm';
import EditPasswordForm from '@/components/profileComponents/editPasswordForm';
import SetAddress from '@/components/profileComponents/setAddress';
import EditAddress from '@/components/profileComponents/editAddress';
import UserInfoAndAddresses from '@/components/profileComponents/displayUserInfo';
import SignOutBtn from '@/components/menuComponents/menu/signOutBtn';

type Tab = 'profile' | 'password' | 'address' | 'info'| 'editAddress';

const TABS = [
  { id: 'profile', label: 'Edit Profile', icon: User },
  { id: 'password', label: 'Edit Password', icon: Lock },
  { id: 'address', label: 'Create Address', icon: MapPin },
  { id: 'editAddress', label: 'Edit Address', icon: UserPen },
  { id: 'info', label: 'Info', icon: CircleUserRound },
] as const;

export default function AccountSettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('profile');

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-900 font-unbounded py-12 px-6 lg:px-16">
      <div className="max-w-5xl mx-auto">
        
        {/* Page Header */}
        <div className="pb-8 border-b border-slate-200 mb-8">
          <h1 className="text-sm font-bold uppercase tracking-[0.2em]">
            Account Settings
          </h1>
          <p className="text-xs font-light text-slate-500 mt-2">
            Manage your personal details, security, and shipping address.
          </p>
        </div>

        {/* Main Layout: Sidebar + Content */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left Sidebar Navigation */}
          <aside className="md:col-span-4 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs transition-all text-left ${
                    isActive
                      ? 'bg-slate-900 text-white font-bold shadow-md shadow-slate-900/10'
                      : 'text-slate-600 font-light hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="tracking-wider uppercase text-[10px]">
                    {tab.label}
                  </span>
                </button>
              );
            })}
            <SignOutBtn />
            
          </aside>

          {/* Right Form Container */}
          <main className="md:col-span-8 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm">
            {activeTab === 'profile' && <EditProfileForm />}
            {activeTab === 'password' && <EditPasswordForm />}
            {activeTab === 'address' && <SetAddress />}
            {activeTab === 'editAddress' && <EditAddress />}
            {activeTab === 'info' && <UserInfoAndAddresses />}
          </main>

        </div>
      </div>
    </div>
  );
}