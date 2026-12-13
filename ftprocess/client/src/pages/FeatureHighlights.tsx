// src/components/FeatureHighlights.tsx
import React from "react";
import { FiShield, FiLock, FiTruck, FiHeadphones } from "react-icons/fi";

interface FeatureItem {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const features: FeatureItem[] = [
  {
    icon: <FiShield className="w-8 h-8 text-amber-500" />,
    title: "Genuine Products",
    description: "100% Quality Assurance",
  },
  {
    icon: <FiLock className="w-8 h-8 text-amber-500" />,
    title: "Secure Payment",
    description: "End-to-End Encryption",
  },
  {
    icon: <FiTruck className="w-8 h-8 text-amber-500" />,
    title: "Fast Shipping",
    description: "Across All India",
  },
  {
    icon: <FiHeadphones className="w-8 h-8 text-amber-500" />,
    title: "24/7 Support",
    description: "Here For You Anytime",
  },
];

const FeatureHighlights: React.FC = () => {
  return (
    <section className="bg-white py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="flex flex-col items-center text-center p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition duration-200 shadow-sm hover:shadow-md border border-gray-100"
            >
              <div className="mb-3 p-2 rounded-full bg-amber-50">
                {feature.icon}
              </div>
              <h4 className="text-sm font-bold text-gray-800 mb-0.5">
                {feature.title}
              </h4>
              <p className="text-xs text-gray-500">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeatureHighlights;