import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Button = ({ 
  children, 
  className, 
  variant = 'primary', 
  size = 'md', 
  isLoading = false,
  ...props 
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-[#1E2761] text-white hover:bg-[#151b44] shadow-md hover:shadow-lg transform hover:-translate-y-0.5',
    secondary: 'bg-[#CADCFC] text-[#1E2761] hover:bg-[#b0ccf9]',
    accent: 'bg-[#F96167] text-white hover:bg-[#f84a51] shadow-md hover:shadow-lg transform hover:-translate-y-0.5',
    ghost: 'bg-transparent text-[#1E2761] hover:bg-[#CADCFC]/20',
    outline: 'bg-transparent border-2 border-[#1E2761] text-[#1E2761] hover:bg-[#1E2761] hover:text-white',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm rounded-[var(--radius-sm)]',
    md: 'px-6 py-2.5 text-base rounded-[var(--radius-md)]',
    lg: 'px-8 py-3.5 text-lg rounded-[var(--radius-lg)]',
  };

  // Since I'm using vanilla CSS but want utility-like behavior, I'll use inline styles or specific classes
  // Wait, the user said "Use Vanilla CSS for maximum flexibility and control. Avoid using TailwindCSS unless the USER explicitly requests it".
  // I installed tailwind-merge and clsx, but I should probably stick to class names defined in index.css or module classes.
  // Actually, I'll use traditional class-based styling for the components.

  return (
    <button 
      className={`btn btn-${variant} btn-${size} ${className || ''}`} 
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? <span className="spinner"></span> : children}
    </button>
  );
};

export default Button;
