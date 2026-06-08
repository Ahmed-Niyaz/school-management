import { useEffect, useState } from 'react';
import { getMyProfile } from '../../api/students.api';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start py-2.5 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <span className="w-32 text-sm text-gray-500 dark:text-gray-400 flex-shrink-0">{label}</span>
      <span className="flex-1 min-w-0 break-words text-sm text-gray-900 dark:text-gray-100 font-medium">{value ?? '—'}</span>
    </div>
  );
}

export default function MyProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    getMyProfile()
      .then((r) => setProfile(r.data))
      .catch(() => setError('Failed to load your profile'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner className="h-64" />;
  if (error)   return (
    <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
      <p className="text-sm text-red-600">{error}</p>
    </div>
  );
  if (!profile) return null;

  return (
    <div className="max-w-2xl space-y-4">
      {/* Header card */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center
            text-primary-700 font-bold text-2xl">
            {profile.firstName?.[0]}{profile.lastName?.[0]}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{profile.fullName}</h2>
            <p className="text-sm font-mono text-gray-400 dark:text-gray-500 mt-0.5">{profile.studentCode}</p>
            <div className="flex gap-2 mt-2">
              {profile.sectionName && (
                <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5
                  rounded-full font-medium">
                  {profile.sectionName}
                </span>
              )}
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                profile.active
                  ? 'bg-green-100 text-green-700'
                  : 'bg-red-100 text-red-600'
              }`}>
                {profile.active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Personal info */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
            Personal
          </h3>
          <InfoRow label="Date of Birth" value={formatDate(profile.dateOfBirth)} />
          <InfoRow label="Gender"        value={profile.gender} />
          <InfoRow label="Address"       value={profile.address} />
        </div>

        {/* Parent info */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
            Parent / Guardian
          </h3>
          <InfoRow label="Name"  value={profile.parentName} />
          <InfoRow label="Phone" value={profile.parentPhone} />
          <InfoRow label="Email" value={profile.parentEmail} />
        </div>
      </div>

      {/* Portal access */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
        <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-3">
          Portal Access
        </h3>
        <InfoRow
          label="Login Account"
          value={profile.hasLoginAccount ? 'Active — you are logged in' : 'Not set up'}
        />
      </div>
    </div>
  );
}