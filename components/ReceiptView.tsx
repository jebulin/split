import React from 'react';
import { ReceiptItem } from '../types';

interface ReceiptViewProps {
  items: ReceiptItem[];
  currency: string;
  loading?: boolean;
}

export const ReceiptView: React.FC<ReceiptViewProps> = ({ items, currency, loading }) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p>Analyzing receipt...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 text-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
        <p className="text-lg font-medium">No receipt loaded</p>
        <p className="text-sm">Upload an image to get started</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 space-y-3 pb-24">
      <h2 className="text-xl font-bold text-slate-800 mb-4 sticky top-0 bg-white/90 backdrop-blur-sm py-2 z-10 border-b">
        Receipt Items
      </h2>
      {items.map((item) => (
        <div 
          key={item.id} 
          className={`p-3 rounded-lg border transition-all duration-200 ${
            item.assignedTo.length > 0 
              ? 'bg-indigo-50 border-indigo-200' 
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h3 className="font-medium text-slate-800">{item.name}</h3>
              <div className="flex flex-wrap gap-1 mt-2">
                {item.assignedTo.length > 0 ? (
                  item.assignedTo.map((person, idx) => (
                    <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800">
                      {person}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">Unassigned</span>
                )}
              </div>
            </div>
            <div className="text-right ml-4">
              <span className="text-slate-900 font-semibold">
                {currency}{item.price.toFixed(2)}
              </span>
              {item.assignedTo.length > 1 && (
                <div className="text-xs text-slate-500 mt-1">
                  {currency}{(item.price / item.assignedTo.length).toFixed(2)} / person
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
