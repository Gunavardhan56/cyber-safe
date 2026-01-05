export const categories = [
  {
    id: 'financial',
    name: 'Financial Fraud',
    keywords: ['money', 'upi', 'bank', 'account', 'transaction', 'payment', 'transfer', 'paytm', 'phonepe', 'gpay', 'fraud', 'scam', 'cheated', 'lost money', 'rupees', 'amount'],
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true },
      { name: 'mobile', label: 'Registered Mobile', type: 'tel', required: true, pattern: '^[0-9]{10}$' },
      { name: 'bankName', label: 'Bank Name', type: 'select', required: true, options: ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Punjab National Bank', 'Bank of Baroda', 'Canara Bank', 'Union Bank', 'Other'] },
      { name: 'ifscCode', label: 'IFSC Code', type: 'text', required: true, pattern: '^[A-Z]{4}0[A-Z0-9]{6}$' },
      { name: 'accountNumber', label: 'Account Number', type: 'text', required: true },
      { name: 'upiId', label: 'UPI ID', type: 'text', required: false, pattern: '^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$' },
      { name: 'transactionId', label: 'Transaction ID', type: 'text', required: true },
      { name: 'amountLost', label: 'Amount Lost (₹)', type: 'number', required: true, min: 1 },
      { name: 'dateTime', label: 'Date & Time of Incident', type: 'datetime-local', required: true },
      { name: 'description', label: 'Incident Description', type: 'textarea', required: true }
    ]
  },
  {
    id: 'scam-calls',
    name: 'Scam Calls',
    keywords: ['call', 'phone', 'calling', 'fraud call', 'scam call', 'fake call', 'threatening', 'lottery', 'prize', 'kbc', 'court', 'police call'],
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true },
      { name: 'mobile', label: 'Your Mobile Number', type: 'tel', required: true, pattern: '^[0-9]{10}$' },
      { name: 'callerNumber', label: 'Caller Number', type: 'tel', required: true },
      { name: 'dateTime', label: 'Date & Time of Call', type: 'datetime-local', required: true },
      { name: 'callType', label: 'Type of Scam', type: 'select', required: true, options: ['Lottery/Prize', 'Bank/KYC Update', 'Police/Court Threat', 'Job Offer', 'Loan Approval', 'Investment Scheme', 'Other'] },
      { name: 'description', label: 'What did the caller say?', type: 'textarea', required: true }
    ]
  },
  {
    id: 'phishing',
    name: 'Phishing',
    keywords: ['email', 'link', 'message', 'sms', 'whatsapp', 'suspicious link', 'fake website', 'password', 'otp', 'verify', 'account blocked', 'update kyc'],
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true },
      { name: 'mobile', label: 'Your Mobile Number', type: 'tel', required: true, pattern: '^[0-9]{10}$' },
      { name: 'email', label: 'Your Email (if applicable)', type: 'email', required: false },
      { name: 'phishingMethod', label: 'How did you receive it?', type: 'select', required: true, options: ['SMS', 'Email', 'WhatsApp', 'Other Messaging App', 'Social Media'] },
      { name: 'suspiciousLink', label: 'Suspicious Link/URL', type: 'url', required: false },
      { name: 'dateTime', label: 'Date & Time Received', type: 'datetime-local', required: true },
      { name: 'description', label: 'Describe the message/email', type: 'textarea', required: true }
    ]
  },
  {
    id: 'attempted-fraud',
    name: 'Attempted Fraud',
    keywords: ['tried', 'attempt', 'almost', 'nearly', 'prevented', 'stopped', 'suspicious activity'],
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true },
      { name: 'mobile', label: 'Your Mobile Number', type: 'tel', required: true, pattern: '^[0-9]{10}$' },
      { name: 'dateTime', label: 'Date & Time of Incident', type: 'datetime-local', required: true },
      { name: 'fraudType', label: 'Type of Attempt', type: 'select', required: true, options: ['Online Payment', 'Bank Transaction', 'OTP Request', 'Personal Information', 'Other'] },
      { name: 'description', label: 'What happened?', type: 'textarea', required: true }
    ]
  },
  {
    id: 'data-theft',
    name: 'Data Theft / Blackmail',
    keywords: ['blackmail', 'extortion', 'data', 'photos', 'videos', 'personal information', 'threatening', 'ransom', 'leaked'],
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true },
      { name: 'mobile', label: 'Your Mobile Number', type: 'tel', required: true, pattern: '^[0-9]{10}$' },
      { name: 'dataType', label: 'Type of Data Involved', type: 'select', required: true, options: ['Personal Photos/Videos', 'Financial Information', 'Identity Documents', 'Login Credentials', 'Other'] },
      { name: 'platform', label: 'Platform/App Involved', type: 'text', required: false },
      { name: 'dateTime', label: 'When did you discover this?', type: 'datetime-local', required: true },
      { name: 'description', label: 'Describe the situation', type: 'textarea', required: true }
    ]
  },
  {
    id: 'harassment',
    name: 'Cyber Harassment',
    keywords: ['harassment', 'bullying', 'stalking', 'threatening', 'abuse', 'social media', 'trolling'],
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true },
      { name: 'mobile', label: 'Your Mobile Number', type: 'tel', required: true, pattern: '^[0-9]{10}$' },
      { name: 'platform', label: 'Platform Where It Occurred', type: 'select', required: true, options: ['Facebook', 'Instagram', 'Twitter/X', 'WhatsApp', 'Email', 'Other'] },
      { name: 'harasserInfo', label: 'Harasser Information (if known)', type: 'text', required: false },
      { name: 'dateTime', label: 'When did this start?', type: 'datetime-local', required: true },
      { name: 'description', label: 'Describe the harassment', type: 'textarea', required: true }
    ]
  },
  {
    id: 'other',
    name: 'Other',
    keywords: ['other', 'different', 'something else'],
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', required: true },
      { name: 'mobile', label: 'Your Mobile Number', type: 'tel', required: true, pattern: '^[0-9]{10}$' },
      { name: 'incidentType', label: 'Type of Incident', type: 'text', required: true },
      { name: 'dateTime', label: 'Date & Time of Incident', type: 'datetime-local', required: true },
      { name: 'description', label: 'Describe what happened', type: 'textarea', required: true }
    ]
  }
];

export const identifyCategory = (description) => {
  const lowerDesc = description.toLowerCase();
  
  for (const category of categories) {
    const matchCount = category.keywords.filter(keyword => 
      lowerDesc.includes(keyword.toLowerCase())
    ).length;
    
    if (matchCount > 0) {
      return category;
    }
  }
  
  return categories.find(c => c.id === 'other');
};

export const extractDataFromDescription = (description, category) => {
  const extracted = {};
  const lowerDesc = description.toLowerCase();
  
  // Extract amount
  const amountMatch = description.match(/(?:rs\.?|₹|rupees?)\s*(\d+(?:,\d+)*(?:\.\d+)?)/i) ||
                     description.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:rs\.?|₹|rupees?)/i);
  if (amountMatch) {
    const amount = amountMatch[1].replace(/,/g, '');
    extracted.amountLost = amount;
  }
  
  // Extract UPI ID
  const upiMatch = description.match(/([a-zA-Z0-9.\-_]+@[a-zA-Z]+)/i);
  if (upiMatch) {
    extracted.upiId = upiMatch[1];
  }
  
  // Extract phone numbers
  const phoneMatch = description.match(/\b\d{10}\b/);
  if (phoneMatch) {
    extracted.callerNumber = phoneMatch[0];
  }
  
  // Extract URLs
  const urlMatch = description.match(/(https?:\/\/[^\s]+)/i);
  if (urlMatch) {
    extracted.suspiciousLink = urlMatch[1];
  }
  
  // Extract platform mentions
  const platforms = ['paytm', 'phonepe', 'gpay', 'googlepay', 'whatsapp', 'facebook', 'instagram', 'twitter'];
  for (const platform of platforms) {
    if (lowerDesc.includes(platform)) {
      extracted.platform = platform.charAt(0).toUpperCase() + platform.slice(1);
      break;
    }
  }
  
  return extracted;
};

export const supportMessages = {
  emotional: [
    "You've taken the right step by reporting this.",
    "It's okay to feel anxious. We're here to help.",
    "You are not expected to know technical terms.",
    "Taking action is the most important thing, and you've done that.",
    "Many people face similar situations. You're not alone."
  ],
  guidance: [
    {
      question: "What is an IFSC code?",
      answer: "IFSC code is an 11-character code that identifies your bank branch. You can find it on your cheque book, bank passbook, or internet banking."
    },
    {
      question: "What is a transaction ID?",
      answer: "Transaction ID is a unique reference number for your payment. You can find it in your bank statement, UPI app transaction history, or payment confirmation SMS/email."
    },
    {
      question: "What if I don't remember the exact time?",
      answer: "An approximate time is fine. Try to remember if it was morning, afternoon, evening, or night."
    },
    {
      question: "What happens after I submit?",
      answer: "Your complaint will be reviewed for data consistency. If any information needs correction, you'll be notified. Once verified, it will be processed further."
    },
    {
      question: "Will I get my money back?",
      answer: "This app helps you file a proper complaint. Recovery depends on investigation by authorities and banks. The sooner you report, the better."
    }
  ]
};

export const getComplaintStatusInfo = (status) => {
  const statuses = {
    submitted: {
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      icon: '🟡',
      message: 'Your complaint has been received and is awaiting initial review.'
    },
    'under-review': {
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: '🔵',
      message: 'Your complaint is being checked for data consistency.'
    },
    'correction-required': {
      color: 'bg-orange-100 text-orange-800 border-orange-200',
      icon: '⚠️',
      message: 'Some details need correction. Please update the highlighted fields.'
    },
    'in-progress': {
      color: 'bg-green-100 text-green-800 border-green-200',
      icon: '🟢',
      message: 'Your complaint is now being processed.'
    },
    escalated: {
      color: 'bg-purple-100 text-purple-800 border-purple-200',
      icon: '🟣',
      message: 'Your complaint has been forwarded for further processing.'
    },
    closed: {
      color: 'bg-gray-100 text-gray-800 border-gray-200',
      icon: '⚫',
      message: 'This complaint has been closed.'
    }
  };
  
  return statuses[status] || statuses.submitted;
};

export const validateComplaintData = (complaint) => {
  const flags = [];
  const data = complaint.formData;

  // Validate UPI ID format
  if (data.upiId) {
    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
    if (!upiRegex.test(data.upiId)) {
      flags.push({
        field: 'UPI ID',
        issue: 'Format does not match standard UPI pattern (name@bank)'
      });
    }
  }

  // Validate IFSC code
  if (data.ifscCode) {
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifscRegex.test(data.ifscCode)) {
      flags.push({
        field: 'IFSC Code',
        issue: 'Invalid IFSC code format (should be 11 characters: XXXX0XXXXXX)'
      });
    }
  }

  // Validate mobile number
  if (data.mobile) {
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(data.mobile)) {
      flags.push({
        field: 'Mobile Number',
        issue: 'Must be exactly 10 digits'
      });
    }
  }

  // Validate amount
  if (data.amountLost) {
    const amount = parseFloat(data.amountLost);
    if (isNaN(amount) || amount <= 0) {
      flags.push({
        field: 'Amount Lost',
        issue: 'Amount must be a positive number'
      });
    }
  }

  // Validate date is not in future
  if (data.dateTime) {
    const selectedDate = new Date(data.dateTime);
    const now = new Date();
    if (selectedDate > now) {
      flags.push({
        field: 'Date & Time',
        issue: 'Date cannot be in the future'
      });
    }
  }

  // Check for missing critical fields based on category
  if (complaint.categoryId === 'financial') {
    if (!data.transactionId) {
      flags.push({
        field: 'Transaction ID',
        issue: 'Missing transaction ID for financial fraud case'
      });
    }
    if (!data.amountLost) {
      flags.push({
        field: 'Amount Lost',
        issue: 'Amount lost is required for financial fraud'
      });
    }
  }

  // Validate transaction ID format (should not be empty or too short)
  if (data.transactionId && data.transactionId.length < 5) {
    flags.push({
      field: 'Transaction ID',
      issue: 'Transaction ID seems too short to be valid'
    });
  }

  return flags;
};
