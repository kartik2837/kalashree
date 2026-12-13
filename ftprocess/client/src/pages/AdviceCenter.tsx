import React, { useState } from 'react';

interface FAQ {
  id: number;
  question: string;
  answer: string;
  category: string;
}

interface AdviceCenterProps {
  className?: string;
}

const AdviceCenter: React.FC<AdviceCenterProps> = ({ className = '' }) => {
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showContactForm, setShowContactForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  // FAQ Data
  const faqs: FAQ[] = [
    {
      id: 1,
      question: 'How do I choose the right pump for my needs?',
      category: 'Selection',
      answer: 'Choosing the right pump depends on several factors including flow rate, pressure requirements, fluid type, and application. Our experts can help you assess your specific needs and recommend the perfect pump solution.'
    },
    {
      id: 2,
      question: 'Why did my pump suddenly stop working?',
      category: 'Troubleshooting',
      answer: 'Pump failure can occur due to various reasons including power issues, clogged filters, worn-out parts, or improper maintenance. Our technical team can diagnose the problem and provide quick solutions.'
    },
    {
      id: 3,
      question: 'How often should I service my pump?',
      category: 'Maintenance',
      answer: 'Regular maintenance is crucial for pump longevity. We recommend servicing your pump every 3-6 months depending on usage and operating conditions. Our maintenance packages ensure optimal performance.'
    },
    {
      id: 4,
      question: 'What are the signs of a failing pump?',
      category: 'Troubleshooting',
      answer: 'Common signs include unusual noises, reduced flow rate, increased energy consumption, leaks, and vibration. Early detection can prevent costly breakdowns.'
    },
    {
      id: 5,
      question: 'Can you provide custom pump solutions?',
      category: 'Solutions',
      answer: 'Yes! We specialize in custom pump solutions tailored to your specific requirements. Our engineering team can design and manufacture pumps for unique applications.'
    },
    {
      id: 6,
      question: 'What is the warranty period for your pumps?',
      category: 'Support',
      answer: 'We offer comprehensive warranty coverage on all our pumps. Standard warranty is 12 months, with extended warranty options available for industrial applications.'
    },
    {
      id: 7,
      question: 'Do you offer emergency repair services?',
      category: 'Support',
      answer: 'Yes, we provide 24/7 emergency repair services for critical pump failures. Our team is always ready to respond to urgent situations.'
    },
    {
      id: 8,
      question: 'How do I calculate pump efficiency?',
      category: 'Technical',
      answer: 'Pump efficiency is calculated by comparing the hydraulic power output to the mechanical power input. Our experts can help you optimize your system for maximum efficiency.'
    }
  ];

  // Filter FAQs based on search and category
  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Categories for filter
  const categories = ['all', 'Selection', 'Troubleshooting', 'Maintenance', 'Solutions', 'Support', 'Technical'];

  const toggleFAQ = (id: number) => {
    setActiveFAQ(activeFAQ === id ? null : id);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setShowContactForm(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
    }, 3000);
  };

  return (
    <div className={`bg-gradient-to-b from-gray-50 to-white ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-block bg-blue-100 rounded-full px-4 py-1 mb-4">
            <span className="text-blue-700 text-sm font-medium"> Resource Center</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Pump Knowledge & Advice Center
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            The more you know, the better the experience. Our customers depend on us for 
            premium quality at affordable price.
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Introduction Card */}
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="text-4xl"></div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-3">
                    We have a thing for answers and solutions. Find them all.
                  </h2>
                  <p className="text-gray-600 leading-relaxed">
                    We don't just supply and distribute pumps, we also provide effective solutions. 
                    Have you ever found yourself perplexed by a pump that stopped working or worse yet, 
                    not been able to choose the right pump for your needs? We understand. 
                    What's more, we've taken it a step further and created a resource centre just for you.
                  </p>
                </div>
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 shadow-sm">
                <div className="text-3xl mb-3"></div>
                <h3 className="font-semibold text-gray-800 mb-2">Expert Advice</h3>
                <p className="text-gray-600 text-sm">
                  Get unique access to professional advice sourced from a pool of our pump experts.
                </p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 shadow-sm">
                <div className="text-3xl mb-3"></div>
                <h3 className="font-semibold text-gray-800 mb-2">Ask Questions</h3>
                <p className="text-gray-600 text-sm">
                  Ask all the pump-related questions you want and have ever pondered.
                </p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 shadow-sm">
                <div className="text-3xl mb-3"></div>
                <h3 className="font-semibold text-gray-800 mb-2">24/7 Support</h3>
                <p className="text-gray-600 text-sm">
                  Our staff are readily available via phone or email to chat with you about any pump issues.
                </p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-6 shadow-sm">
                <div className="text-3xl mb-3"></div>
                <h3 className="font-semibold text-gray-800 mb-2">Quick Solutions</h3>
                <p className="text-gray-600 text-sm">
                  Get fast and effective solutions for all your pump-related problems.
                </p>
              </div>
            </div>

            {/* FAQ Section */}
            <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">Frequently Asked Questions</h2>
                  <p className="text-gray-600 text-sm mt-1">Find answers to common pump-related questions</p>
                </div>
                <span className="text-3xl"></span>
              </div>

              {/* Search and Filter */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    placeholder="Search questions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></span>
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat === 'all' ? 'All Categories' : cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* FAQ List */}
              <div className="space-y-3">
                {filteredFAQs.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <span className="text-4xl block mb-2">🔎</span>
                    <p>No questions found matching your search.</p>
                  </div>
                ) : (
                  filteredFAQs.map((faq) => (
                    <div key={faq.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => toggleFAQ(faq.id)}
                        className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-blue-600 font-medium">Q.</span>
                          <span className="font-medium text-gray-800">{faq.question}</span>
                        </div>
                        <span className="text-gray-400">
                          {activeFAQ === faq.id ? '−' : '+'}
                        </span>
                      </button>
                      {activeFAQ === faq.id && (
                        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
                          <div className="flex items-start gap-3">
                            <span className="text-green-600 font-medium">A.</span>
                            <p className="text-gray-700">{faq.answer}</p>
                          </div>
                          <div className="mt-2">
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                              {faq.category}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Quick Contact Card */}
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-lg p-6 text-white">
              <div className="text-3xl mb-3">💬</div>
              <h3 className="text-xl font-bold mb-2">Need Expert Advice?</h3>
              <p className="text-blue-100 text-sm mb-4">
                Our pump experts are ready to help you with any questions or issues.
              </p>
              <button
                onClick={() => setShowContactForm(true)}
                className="w-full bg-white text-blue-600 font-semibold py-2 px-4 rounded-lg hover:bg-blue-50 transition-colors"
              >
                Ask an Expert
              </button>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h4 className="font-semibold text-gray-800 mb-4">Why Choose Us?</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl"></span>
                  <div>
                    <p className="font-medium text-gray-800">Expert Team</p>
                    <p className="text-xs text-gray-500">20+ years of experience</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl"></span>
                  <div>
                    <p className="font-medium text-gray-800">Quality Products</p>
                    <p className="text-xs text-gray-500">Premium quality at affordable price</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl"></span>
                  <div>
                    <p className="font-medium text-gray-800">Fast Support</p>
                    <p className="text-xs text-gray-500">24/7 customer service</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-2xl"></span>
                  <div>
                    <p className="font-medium text-gray-800">Custom Solutions</p>
                    <p className="text-xs text-gray-500">Tailored to your needs</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Methods */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h4 className="font-semibold text-gray-800 mb-4">Contact Methods</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                  <span className="text-2xl"></span>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Phone</p>
                    <p className="text-xs text-gray-500">+91 9312315676</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                  <span className="text-2xl"></span>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Email</p>
                    <p className="text-xs text-gray-500">support@ftprocess.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors">
                  <span className="text-2xl"></span>
                  <div>
                    <p className="text-sm font-medium text-gray-800">Live Chat</p>
                    <p className="text-xs text-gray-500">Available 24/7</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Form Modal */}
      {showContactForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-800">Ask an Expert</h3>
              <button
                onClick={() => setShowContactForm(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            {isSubmitted ? (
              <div className="text-center py-8">
                <span className="text-4xl block mb-3"></span>
                <h4 className="text-xl font-semibold text-gray-800 mb-2">Message Sent!</h4>
                <p className="text-gray-600">Our expert will get back to you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Enter your email"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Enter your phone number"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="What's your question about?"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Question *
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Describe your pump issue or question in detail..."
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdviceCenter;