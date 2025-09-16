
import React from 'react';

interface FunctionCardProps {
  icon: string;
  name: string;
  dataFunction: string;
  isActive: boolean;
  onClick: () => void;
  dataRequiresTwo?: boolean;
}

const FunctionCard: React.FC<FunctionCardProps> = ({ icon, name, dataFunction, isActive, onClick, dataRequiresTwo }) => {
  return (
    <div
      className={`function-card p-4 bg-gray-700 rounded-lg text-center cursor-pointer transition border-2 ${isActive ? 'border-blue-500' : 'border-transparent hover:border-gray-600'}`}
      data-function={dataFunction}
      {...(dataRequiresTwo && { 'data-requires-two': 'true' })}
      onClick={onClick}
    >
      <div className="text-3xl mb-2">{icon}</div>
      <div className="text-sm font-medium text-gray-200">{name}</div>
    </div>
  );
};

export default FunctionCard;
