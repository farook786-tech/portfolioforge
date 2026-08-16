import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({ to = '/', label = 'Back to Home' }) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (to) {
      navigate(to);
    } else {
      navigate(-1);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-2 text-xs font-semibold font-display text-[#6E6E82] hover:text-white bg-[#0E0E12]/80 hover:bg-[#16161C] border border-[#28283A] hover:border-[#6E6E82] px-3.5 py-1.5 rounded-lg backdrop-blur-md transition-all duration-200 shadow-sm group mb-6"
    >
      <ArrowLeft className="w-3.5 h-3.5 text-[#6E6E82] group-hover:text-primary group-hover:-translate-x-0.5 transition-all" />
      <span>{label}</span>
    </button>
  );
}
