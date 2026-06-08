import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { ArrowLeft, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { enrollStudent } from '../../api/students.api';
import { getAllSections } from '../../api/academic.api';
import FormField from '../../components/common/FormField';
import Input from '../../components/common/Input';

const schema = yup.object({
  firstName:   yup.string().required('First name is required'),
  lastName:    yup.string().required('Last name is required'),
  dateOfBirth: yup.string().required('Date of birth is required'),
  gender:      yup.string().required('Gender is required'),
  address:     yup.string().nullable(),
  parentName:  yup.string().required('Parent name is required'),
  parentPhone: yup.string().required('Parent phone is required'),
  parentEmail: yup.string().email('Invalid email').nullable()
    .transform((v) => v === '' ? null : v),
  sectionId:   yup.number().typeError('Please select a section').required('Section is required'),
  createAccount: yup.boolean().default(false),
  username: yup.string().when('createAccount', {
    is: true,
    then: (s) => s.required('Username is required'),
    otherwise: (s) => s.optional(),
  }),
  password: yup.string().when('createAccount', {
    is: true,
    then: (s) => s.required('Password is required').min(6, 'Minimum 6 characters'),
    otherwise: (s) => s.optional(),
  }),
});

export default function EnrollStudentPage() {
  const navigate = useNavigate();
  const [sections, setSections] = useState([]);
  const [showPw, setShowPw]     = useState(false);
  const [success, setSuccess]   = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register, handleSubmit, watch,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { createAccount: false },
  });

  const createAccount = watch('createAccount');

  useEffect(() => {
    getAllSections()
      .then((res) => setSections(res.data))
      .catch(() => {});
  }, []);

  const onSubmit = async (data) => {
    setApiError('');
    const payload = {
      firstName:   data.firstName,
      lastName:    data.lastName,
      dateOfBirth: data.dateOfBirth,
      gender:      data.gender,
      address:     data.address || undefined,
      parentName:  data.parentName,
      parentPhone: data.parentPhone,
      parentEmail: data.parentEmail || undefined,
      sectionId:   Number(data.sectionId),
      ...(data.createAccount && {
        username: data.username,
        password: data.password,
      }),
    };

    try {
      await enrollStudent(payload);
      setSuccess(true);
      setTimeout(() => navigate('/students'), 1800);
    } catch (err) {
      setApiError(err.response?.data?.error ?? 'Enrollment failed. Please try again.');
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle className="w-7 h-7 text-green-600" />
        </div>
        <p className="text-gray-900 dark:text-gray-100 font-semibold">Student enrolled successfully!</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">Redirecting back to students list...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <Link
        to="/students"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-800 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Students
      </Link>

      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">Enroll New Student</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Fill in the student's details to create their school record.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">

          {/* Personal Info */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="First Name" error={errors.firstName?.message} required>
                <Input {...register('firstName')} placeholder="Ravi" error={errors.firstName} />
              </FormField>
              <FormField label="Last Name" error={errors.lastName?.message} required>
                <Input {...register('lastName')} placeholder="Kumar" error={errors.lastName} />
              </FormField>
              <FormField label="Date of Birth" error={errors.dateOfBirth?.message} required>
                <Input
                  {...register('dateOfBirth')}
                  type="date"
                  max={new Date().toISOString().split('T')[0]}
                  error={errors.dateOfBirth}
                />
              </FormField>
              <FormField label="Gender" error={errors.gender?.message} required>
                <select
                  {...register('gender')}
                  className={`w-full px-3 py-2 border rounded-lg text-sm outline-none transition-colors bg-white dark:bg-gray-900
                    ${errors.gender
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-gray-300 dark:border-gray-700 focus:border-primary-500 focus:ring-1 focus:ring-primary-200'}`}
                >
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </FormField>
              <FormField label="Address" error={errors.address?.message} className="col-span-2">
                <Input {...register('address')} placeholder="123 MG Road, Bangalore" />
              </FormField>
            </div>
          </div>

          {/* Parent */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">
              Parent / Guardian
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Parent Name" error={errors.parentName?.message} required>
                <Input {...register('parentName')} placeholder="Suresh Kumar" error={errors.parentName} />
              </FormField>
              <FormField label="Parent Phone" error={errors.parentPhone?.message} required>
                <Input {...register('parentPhone')} placeholder="9876543210" type="tel" error={errors.parentPhone} />
              </FormField>
              <FormField label="Parent Email" error={errors.parentEmail?.message} className="col-span-2">
                <Input {...register('parentEmail')} placeholder="suresh@email.com" type="email" />
              </FormField>
            </div>
          </div>

          {/* Academic */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">
              Academic
            </h3>
            <FormField label="Section" error={errors.sectionId?.message} required>
              <select
                {...register('sectionId', { valueAsNumber: true })}
                className={`w-full max-w-sm px-3 py-2 border rounded-lg text-sm outline-none
                  transition-colors bg-white dark:bg-gray-900
                  ${errors.sectionId
                    ? 'border-red-400'
                    : 'border-gray-300 dark:border-gray-700 focus:border-primary-500 focus:ring-1 focus:ring-primary-200'}`}
              >
                <option value="">Select a section</option>
                {sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.schoolClassName} – {sec.name} &nbsp;({sec.academicYearName})
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          {/* Optional Login Account */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">
              Portal Access
            </h3>
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                {...register('createAccount')}
                type="checkbox"
                className="w-4 h-4 rounded accent-primary-600"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Create login account for student portal now
              </span>
            </label>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 ml-7">
              You can also do this later from the student's profile.
            </p>

            {createAccount && (
              <div className="mt-4 ml-7 grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
                <FormField label="Username" error={errors.username?.message} required>
                  <Input
                    {...register('username')}
                    placeholder="ravi.kumar"
                    autoComplete="off"
                    error={errors.username}
                  />
                </FormField>
                <FormField label="Password" error={errors.password?.message} required>
                  <div className="relative">
                    <Input
                      {...register('password')}
                      type={showPw ? 'text' : 'password'}
                      placeholder="Min 6 characters"
                      autoComplete="new-password"
                      error={errors.password}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600"
                    >
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </FormField>
              </div>
            )}
          </div>

          {/* API Error */}
          {apiError && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              <p className="text-sm text-red-600">{apiError}</p>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-2 border-t border-gray-100 dark:border-gray-800">
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-lg
                hover:bg-primary-700 disabled:opacity-60 transition-colors"
            >
              {isSubmitting ? 'Enrolling...' : 'Enroll Student'}
            </button>
            <Link
              to="/students"
              className="px-6 py-2.5 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium
                rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}