import React from 'react';

const CheckoutStepIndicator = ({ currentStep }) => {
  const steps = [
    { id: 1, name: 'Address', icon: '📍' },
    { id: 2, name: 'Payment', icon: '💳' },
    { id: 3, name: 'Review', icon: '📋' },
    { id: 4, name: 'Confirm', icon: '✅' }
  ];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-lg
                  ${currentStep >= step.id
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 text-gray-500'
                  }`}
              >
                {step.icon}
              </div>
              <span className="mt-2 text-sm font-medium">
                {step.name}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-4
                  ${currentStep > step.id ? 'bg-primary-600' : 'bg-gray-200'}`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default CheckoutStepIndicator;