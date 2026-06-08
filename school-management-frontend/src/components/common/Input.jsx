import { forwardRef } from 'react';

const Input = forwardRef(({ error, className = '', ...props }, ref) => (
  <input
    ref={ref}
    {...props}
    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none transition-colors
      bg-white text-gray-900 placeholder:text-gray-400
      dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500
      ${error
        ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/20'
        : 'border-gray-300 dark:border-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'}
      ${className}`}
  />
));

Input.displayName = 'Input';
export default Input;
