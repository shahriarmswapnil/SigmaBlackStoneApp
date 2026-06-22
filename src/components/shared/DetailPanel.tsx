'use client';

import React, { useState } from 'react';
import { ActionButton, DetailField } from '@/types/ui';
import { formatCurrency } from '@/utils/format';

export interface DetailPanelProps {
  title: string;
  fields: DetailField[];
  actions?: ActionButton[];
  onClose: () => void;
  children?: React.ReactNode;
}

function formatFieldValue(value: string | number, format?: DetailField['format']): string {
  if (format === 'currency' && typeof value === 'number') {
    return formatCurrency(value);
  }
  if (format === 'percentage' && typeof value === 'number') {
    return `${value.toFixed(2)}%`;
  }
  if (format === 'date' && typeof value === 'string') {
    return new Date(value).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return String(value);
}

function getButtonClasses(variant: ActionButton['variant']): string {
  switch (variant) {
    case 'primary':
      return 'bg-citco-gold text-white hover:opacity-90';
    case 'danger':
      return 'bg-red-600 text-white hover:bg-red-700';
    case 'secondary':
      return 'border border-gray-300 text-gray-700 hover:bg-gray-50';
  }
}

export default function DetailPanel({
  title,
  fields,
  actions,
  onClose,
  children,
}: DetailPanelProps) {
  const [commentActionIndex, setCommentActionIndex] = useState<number | null>(null);
  const [comment, setComment] = useState('');

  const handleActionClick = (action: ActionButton, index: number) => {
    if (action.requiresComment) {
      setCommentActionIndex(index);
      setComment('');
    } else {
      action.onClick();
    }
  };

  const handleConfirmComment = () => {
    if (commentActionIndex === null || !actions) return;
    const action = actions[commentActionIndex];
    action.onClick();
    setCommentActionIndex(null);
    setComment('');
  };

  const handleCancelComment = () => {
    setCommentActionIndex(null);
    setComment('');
  };

  return (
    <div className="bg-white border-l border-gray-200 shadow-lg w-full max-w-md p-6 flex flex-col h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-heading font-semibold text-citco-text">{title}</h2>
        <button
          onClick={onClose}
          aria-label="Close detail panel"
          className="text-gray-400 hover:text-gray-600 transition-colors p-1"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      {/* Fields */}
      <div className="space-y-4 mb-6">
        {fields.map((field) => (
          <div key={field.label}>
            <dt className="text-sm text-gray-500">{field.label}</dt>
            <dd className="text-body font-medium text-citco-text mt-0.5">
              {formatFieldValue(field.value, field.format)}
            </dd>
          </div>
        ))}
      </div>

      {/* Children (additional content like nested tables) */}
      {children && <div className="mb-6">{children}</div>}

      {/* Actions */}
      {actions && actions.length > 0 && (
        <div className="mt-auto pt-4 border-t border-gray-200">
          {commentActionIndex !== null && (
            <div className="mb-4">
              <label className="block text-sm text-gray-600 mb-1">
                Comment required for: {actions[commentActionIndex].label}
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Enter your comment..."
                className="w-full border border-gray-300 rounded-md p-2 text-body text-citco-text focus:outline-none focus:ring-2 focus:ring-citco-gold resize-none"
                rows={3}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleConfirmComment}
                  disabled={comment.trim().length === 0}
                  className="px-3 py-1.5 text-sm rounded-md bg-citco-gold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                >
                  Confirm
                </button>
                <button
                  onClick={handleCancelComment}
                  className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {actions.map((action, index) => (
              <button
                key={action.label}
                onClick={() => handleActionClick(action, index)}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${getButtonClasses(action.variant)}`}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
