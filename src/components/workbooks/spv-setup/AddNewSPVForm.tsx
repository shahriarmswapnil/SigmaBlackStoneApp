'use client';

import { useState } from 'react';
import FormBuilder from '@/components/shared/FormBuilder';
import { useAppState } from '@/state/AppStateContext';
import { FieldConfig } from '@/types/ui';

const spvTypeOptions = [
  { value: 'Holding Company', label: 'Holding Company' },
  { value: 'Blocker Entity', label: 'Blocker Entity' },
  { value: 'Feeder Fund', label: 'Feeder Fund' },
  { value: 'Co-Investment Vehicle', label: 'Co-Investment Vehicle' },
];

const jurisdictionOptions = [
  { value: 'Cayman Islands', label: 'Cayman Islands' },
  { value: 'Delaware', label: 'Delaware' },
  { value: 'Luxembourg', label: 'Luxembourg' },
  { value: 'British Virgin Islands', label: 'British Virgin Islands' },
];

const fundAssociationOptions = [
  { value: 'Blackstone Real Estate Partners X', label: 'Blackstone Real Estate Partners X' },
  { value: 'Blackstone Capital Partners VIII', label: 'Blackstone Capital Partners VIII' },
  { value: 'Blackstone Credit Partners III', label: 'Blackstone Credit Partners III' },
];

const formFields: FieldConfig[] = [
  {
    name: 'spvName',
    label: 'SPV Name',
    type: 'text',
    required: true,
    maxLength: 100,
  },
  {
    name: 'spvType',
    label: 'SPV Type',
    type: 'dropdown',
    required: true,
    options: spvTypeOptions,
  },
  {
    name: 'jurisdiction',
    label: 'Jurisdiction',
    type: 'dropdown',
    required: true,
    options: jurisdictionOptions,
  },
  {
    name: 'formationDate',
    label: 'Formation Date',
    type: 'datepicker',
    required: true,
  },
  {
    name: 'managingEntity',
    label: 'Managing Entity',
    type: 'text',
    maxLength: 100,
  },
  {
    name: 'fundAssociation',
    label: 'Fund Association',
    type: 'dropdown',
    required: true,
    options: fundAssociationOptions,
  },
  {
    name: 'purposeDescription',
    label: 'Purpose Description',
    type: 'textarea',
    maxLength: 500,
  },
];

/**
 * AddNewSPVForm renders the form for creating a new SPV request.
 * Uses FormBuilder with validation and dispatches SUBMIT_SPV_REQUEST on valid submit.
 * Displays an inline confirmation banner on successful submission.
 */
export default function AddNewSPVForm() {
  const { dispatch } = useAppState();
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleSubmit = (values: Record<string, string>) => {
    dispatch({
      type: 'SUBMIT_SPV_REQUEST',
      payload: {
        spvName: values.spvName,
        spvType: values.spvType as 'Holding Company' | 'Blocker Entity' | 'Feeder Fund' | 'Co-Investment Vehicle',
        jurisdiction: values.jurisdiction as 'Cayman Islands' | 'Delaware' | 'Luxembourg' | 'British Virgin Islands',
        formationDate: values.formationDate,
        managingEntity: values.managingEntity || '',
        fundAssociation: values.fundAssociation,
        purposeDescription: values.purposeDescription || '',
        requestedBy: 'Current Analyst',
      },
    });

    setShowConfirmation(true);

    // Auto-dismiss the confirmation after 5 seconds
    setTimeout(() => {
      setShowConfirmation(false);
    }, 5000);
  };

  return (
    <div className="p-6">
      {showConfirmation && (
        <div
          className="mb-6 p-4 bg-green-100 border border-green-400 text-green-800 rounded-md"
          role="status"
          aria-live="polite"
        >
          <p className="font-medium">
            SPV request has been submitted successfully for approval.
          </p>
        </div>
      )}

      <FormBuilder
        fields={formFields}
        onSubmit={handleSubmit}
        submitLabel="Submit for Approval"
      />
    </div>
  );
}
