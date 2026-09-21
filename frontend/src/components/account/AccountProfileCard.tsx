import React, { useEffect, useState } from 'react';
import { User, EmployeeProfile } from '../../types';
import { request } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { AccountProfileSummaryCard } from './AccountProfileSummaryCard';
import { AccountWorkInfoCard } from './AccountWorkInfoCard';
import { AccountPersonalInfoForm } from './AccountPersonalInfoForm';

interface AccountProfileCardProps {
  user: User;
}

export const AccountProfileCard: React.FC<AccountProfileCardProps> = ({ user }) => {
  const { updateCurrentUser } = useAuth();
  const [profile, setProfile] = useState<EmployeeProfile>({
    user_id: user.id,
    full_name: user.full_name,
    username: user.username,
    email: user.email,
    role: user.role,
    is_active: user.is_active,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const fetchProfile = async () => {
      try {
        const data = await request<EmployeeProfile>('/api/v1/account/profile');
        if (isMounted && data) {
          setProfile(data);
        }
      } catch {
        // Fallback to user prop if fetch encounters error
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    fetchProfile();
    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleProfileUpdated = (updated: EmployeeProfile) => {
    setProfile(updated);
    updateCurrentUser({
      ...user,
      full_name: updated.full_name || user.full_name,
      email: updated.email || user.email,
    });
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-slate-400 animate-pulse">
        Loading employee profile...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Column: Profile Summary & Badges (4 cols) */}
      <div className="lg:col-span-4">
        <AccountProfileSummaryCard
          profile={profile}
          onAvatarUploaded={handleProfileUpdated}
        />
      </div>

      {/* Right Column: Work Details + Personal Info Form (8 cols) */}
      <div className="lg:col-span-8 space-y-5">
        <AccountWorkInfoCard
          profile={profile}
          onProfileSaved={handleProfileUpdated}
        />
        <AccountPersonalInfoForm
          profile={profile}
          onProfileSaved={handleProfileUpdated}
        />
      </div>
    </div>
  );
};
