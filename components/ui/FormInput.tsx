import { icons } from 'lucide-react';
import React from 'react';

type Props = {
  labelName: string;
  value: string;
  icon?: React.ReactNode;
};

function FormInput({ labelName, value, icon }: Props) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <p className="font-base text-[16px]">{labelName}</p>
      <div className="flex items-center gap-2 border border-gray-300 rounded-md p-2">
        <span className="text-gray-400">{icon}</span>
        <input
          type="text"
          className="bg-white hover:border-gray-400 transition"
          value={value}
          readOnly
        />
      </div>
    </div>
  );
}

export default FormInput;
