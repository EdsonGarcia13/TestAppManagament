import React from 'react';

export const StatusSelector = ({ value, onSave }) => {
  const statusOptions = ['pending', 'success', 'failed', 'testing'];
  const colorMap = {
    success: { wrapper: 'bg-green-100', text: 'text-green-800' },
    pending: { wrapper: 'bg-yellow-100', text: 'text-yellow-800' },
    failed:  { wrapper: 'bg-red-100', text: 'text-red-800' },
    testing: { wrapper: 'bg-blue-100', text: 'text-blue-800' }
  };
  const selectedColors = colorMap[(value || 'pending').toLowerCase()] || { wrapper: 'bg-slate-100', text: 'text-slate-800' };

  return (
    <div className={`relative inline-flex items-center rounded-full px-2 py-0.5 ${selectedColors.wrapper}`}>
      <select
        value={value}
        onChange={(e) => onSave(e.target.value)}
        className={`text-xs font-semibold border-none appearance-none bg-transparent focus:outline-none focus:ring-0 cursor-pointer ${selectedColors.text}`}
      >
        {statusOptions.map(opt => (
          <option key={opt} value={opt} className="bg-white text-black">
            {opt.charAt(0).toUpperCase() + opt.slice(1)}
          </option>
        ))}
      </select>
    </div>
  );
};