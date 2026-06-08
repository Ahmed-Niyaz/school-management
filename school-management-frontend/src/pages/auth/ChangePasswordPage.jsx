import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Eye, EyeOff, CheckCircle } from 'lucide-react';
import { changePassword } from '../../api/auth.api';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';

const schema = yup.object({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: yup.string()
    .required('New password is required')
    .min(6, 'Minimum 6 characters')
    .notOneOf([yup.ref('currentPassword')], 'New password must differ from current'),
  confirmPassword: yup.string()
    .required('Please confirm your new password')
    .oneOf([yup.ref('newPassword')], 'Passwords do not match'),
});

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew]         = useState(false);
  const [success, setSuccess]         = useState(false);
  const [apiError, setApiError]       = useState('');

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    setApiError('');
    try {
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword:     data.newPassword,
      });
      setSuccess(true);
      reset();
      setTimeout(() => { setSuccess(false); navigate('/dashboard'); }, 2500);
    } catch (err) {
      setApiError(err.response?.data?.error ?? 'Failed to change password');
    }
  };

  return (
    <div className="max-w-md">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Change Password</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Your new password must be at least 6 characters.
        </p>

        {success && (
          <div className="mb-5 bg-green-50 border border-green-200 rounded-lg px-4 py-3
            flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
            <p className="text-sm text-green-700">
              Password changed successfully. Redirecting...
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField label="Current Password" error={errors.currentPassword?.message} required>
            <div className="relative">
              <Input
                {...register('currentPassword')}
                type={showCurrent ? 'text' : 'password'}
                placeholder="Your current password"
                autoComplete="current-password"
                error={errors.currentPassword}
              />
              <button type="button" onClick={() => setShowCurrent((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500
                  hover:text-gray-600">
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          <FormField label="New Password" error={errors.newPassword?.message} required>
            <div className="relative">
              <Input
                {...register('newPassword')}
                type={showNew ? 'text' : 'password'}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                error={errors.newPassword}
              />
              <button type="button" onClick={() => setShowNew((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500
                  hover:text-gray-600">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </FormField>

          <FormField label="Confirm New Password" error={errors.confirmPassword?.message} required>
            <Input
              {...register('confirmPassword')}
              type="password"
              placeholder="Re-enter new password"
              autoComplete="new-password"
              error={errors.confirmPassword}
            />
          </FormField>

          {apiError && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              <p className="text-sm text-red-600">{apiError}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting || success}
              className="px-6 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors"
            >
              {isSubmitting ? 'Updating...' : 'Update Password'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-2.5 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm
                font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}