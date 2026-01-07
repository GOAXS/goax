import React, { useState } from 'react';

const ModernPricingCard = ({ 
  title = "Professional", 
  price = "99", 
  period = "month",
  features = [
    "Unlimited projects",
    "Advanced analytics",
    "Priority support",
    "Custom integrations",
    "Team collaboration",
    "API access"
  ],
  isPopular = false,
  buttonText = "Get Started"
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="w-full max-w-sm mx-auto p-1">
      {/* Outer glow container */}
      <div className={`
        relative rounded-2xl transition-all duration-700 ease-out
        ${isPopular ? 'bg-gradient-to-r from-red-500/20 via-pink-500/20 to-red-600/20 p-0.5' : 'bg-transparent'}
        ${isHovered ? 'scale-105 shadow-2xl shadow-red-500/25' : 'scale-100'}
      `}>
        {/* Main card */}
        <div 
          className={`
            relative bg-white rounded-2xl p-8 h-full
            transform transition-all duration-500 ease-out
            border border-gray-100 hover:border-red-200
            shadow-lg hover:shadow-xl
            ${isHovered ? 'bg-gradient-to-br from-white to-red-50/30' : ''}
          `}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Popular badge */}
          {isPopular && (
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <div className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-2 rounded-full text-sm font-semibold shadow-lg animate-pulse">
                Most Popular
              </div>
            </div>
          )}

          {/* Header */}
          <div className="text-center mb-8">
            <h3 className={`
              text-2xl font-bold mb-2 transition-all duration-300
              ${isHovered ? 'text-red-600 transform -translate-y-1' : 'text-red-500'}
            `}>
              {title}
            </h3>
            
            {/* Price */}
            <div className="relative">
              <div className={`
                flex items-baseline justify-center mb-4
                transform transition-all duration-500 ease-out
                ${isHovered ? 'scale-110' : 'scale-100'}
              `}>
                <span className="text-red-500 text-5xl font-extrabold tracking-tight">
                  ${price}
                </span>
                <span className="text-red-400 text-lg font-medium ml-2">
                  /{period}
                </span>
              </div>
              
              {/* Animated underline */}
              <div className={`
                h-1 bg-gradient-to-r from-red-400 to-red-600 rounded-full mx-auto transition-all duration-500
                ${isHovered ? 'w-20 opacity-100' : 'w-8 opacity-60'}
              `}></div>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-4 mb-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className={`
                  flex items-center text-left group
                  transform transition-all duration-300 ease-out
                  ${isHovered ? 'translate-x-1' : 'translate-x-0'}
                `}
                style={{ transitionDelay: `${index * 50}ms` }}
              >
                {/* Check icon */}
                <div className={`
                  flex-shrink-0 w-6 h-6 rounded-full mr-4
                  flex items-center justify-center
                  bg-gradient-to-br from-red-100 to-red-200
                  border-2 border-red-300
                  transform transition-all duration-300
                  ${isHovered ? 'scale-110 border-red-400' : 'scale-100'}
                `}>
                  <svg 
                    className={`
                      w-3 h-3 text-red-600 transition-all duration-300
                      ${isHovered ? 'scale-125' : 'scale-100'}
                    `} 
                    fill="currentColor" 
                    viewBox="0 0 20 20"
                  >
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                
                {/* Feature text */}
                <span className={`
                  text-red-700 font-medium transition-all duration-300
                  ${isHovered ? 'text-red-800' : ''}
                `}>
                  {feature}
                </span>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <div className="relative">
            <button className={`
              w-full py-4 px-6 rounded-xl font-bold text-lg
              bg-gradient-to-r from-red-500 to-red-600
              hover:from-red-600 hover:to-red-700
              text-white shadow-lg hover:shadow-xl
              transform transition-all duration-300 ease-out
              hover:scale-105 hover:-translate-y-1
              focus:outline-none focus:ring-4 focus:ring-red-200
              active:scale-95
              relative overflow-hidden group
            `}>
              {/* Button shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
              
              <span className="relative z-10 flex items-center justify-center">
                {buttonText}
                <svg 
                  className={`
                    w-5 h-5 ml-2 transition-all duration-300
                    ${isHovered ? 'translate-x-1' : 'translate-x-0'}
                  `} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </span>
            </button>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-4 right-4 opacity-10">
            <div className={`
              w-16 h-16 rounded-full bg-gradient-to-br from-red-400 to-red-600
              transform transition-all duration-700
              ${isHovered ? 'scale-125 rotate-12' : 'scale-100 rotate-0'}
            `}></div>
          </div>
          
          <div className="absolute bottom-4 left-4 opacity-5">
            <div className={`
              w-12 h-12 rounded-full bg-gradient-to-br from-red-300 to-red-500
              transform transition-all duration-500
              ${isHovered ? 'scale-110 -rotate-12' : 'scale-100 rotate-0'}
            `}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Usage example with multiple cards
const PricingSection = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-red-50/30 py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Choose Your Plan
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Unlock the power of our platform with flexible pricing designed for every business size
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-6">
          <ModernPricingCard
            title="Starter"
            price="29"
            features={[
              "5 projects",
              "Basic analytics",
              "Email support",
              "Standard templates"
            ]}
            buttonText="Start Free Trial"
          />
          
          <ModernPricingCard
            title="Professional"
            price="99"
            isPopular={true}
            features={[
              "Unlimited projects",
              "Advanced analytics",
              "Priority support",
              "Custom integrations",
              "Team collaboration",
              "API access"
            ]}
            buttonText="Get Started"
          />
          
          <ModernPricingCard
            title="Enterprise"
            price="299"
            features={[
              "Everything in Pro",
              "Custom solutions",
              "Dedicated manager",
              "SLA guarantee",
              "Advanced security",
              "Custom integrations"
            ]}
            buttonText="Contact Sales"
          />
        </div>
      </div>
    </div>
  );
};

export default ModernPricingCard;
export { PricingSection };