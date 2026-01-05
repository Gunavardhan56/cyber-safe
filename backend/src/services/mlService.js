import axios from 'axios';

/**
 * ML Service Integration
 * Calls FastAPI service for category classification and entity extraction
 * Falls back to mock response if service unavailable
 */

// Read environment variables (lazy evaluation to ensure dotenv has loaded)
const getMLServiceConfig = () => {
  return {
    url: process.env.ML_SERVICE_URL || 'http://localhost:8000',
    enabled: process.env.ML_SERVICE_ENABLED === 'true',
  };
};

// Debug logging - called after dotenv loads
const logMLServiceConfig = () => {
  const config = getMLServiceConfig();
  console.log('🔧 ML Service Configuration:');
  console.log('  ML_SERVICE_URL:', config.url);
  console.log('  ML_SERVICE_ENABLED:', config.enabled);
};

// Export initialization function
export const initializeMLService = () => {
  logMLServiceConfig();
};

/**
 * Mock response generator (fallback)
 * Uses rule-based keyword matching
 */
const generateMockResponse = (text) => {
  const lowerText = text.toLowerCase();

  // Category detection based on keywords
  let category = 'Other Cybercrime';
  const categoryKeywords = {
    'Financial Fraud': ['upi', 'bank', 'card', 'wallet', 'money', 'transfer', 'payment', 'fraud'],
    'Scam Calls & Social Engineering': ['call', 'phone', 'scam', 'impersonat', 'fake', 'pretend'],
    'Phishing & Malicious Links': ['phishing', 'link', 'email', 'click', 'malicious', 'suspicious'],
    'Attempted Fraud': ['attempt', 'tried', 'almost', 'nearly'],
    'Data Theft / Blackmail / Sextortion': ['blackmail', 'sextortion', 'threat', 'leak', 'data theft'],
    'Cyber Harassment / Impersonation': ['harass', 'bully', 'impersonat', 'fake account', 'stalking'],
  };

  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some((keyword) => lowerText.includes(keyword))) {
      category = cat;
      break;
    }
  }

  // Entity extraction using regex
  const extractedEntities = {};

  // Amount extraction (₹, Rs, INR, numbers)
  const amountMatch = text.match(/(?:₹|Rs\.?|INR)\s*(\d+(?:,\d+)*(?:\.\d+)?)/i);
  if (amountMatch) {
    extractedEntities.amount = parseFloat(amountMatch[1].replace(/,/g, ''));
  }

  // Date extraction (various formats)
  const datePatterns = [
    /(\d{1,2})[-\/](\d{1,2})[-\/](\d{2,4})/,
    /(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{2,4})/i,
  ];
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      extractedEntities.date = match[0];
      break;
    }
  }

  // Time extraction
  const timeMatch = text.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i);
  if (timeMatch) {
    extractedEntities.time = timeMatch[0];
  }

  // UPI ID extraction
  const upiMatch = text.match(/([\w.-]+@[\w]+)/i);
  if (upiMatch) {
    extractedEntities.upiId = upiMatch[1];
  }

  // Phone number extraction
  const phoneMatch = text.match(/(\+?\d{10,14})/);
  if (phoneMatch) {
    extractedEntities.phoneNumber = phoneMatch[1];
  }

  // Email extraction
  const emailMatch = text.match(/([^\s@]+@[^\s@]+\.[^\s@]+)/);
  if (emailMatch) {
    extractedEntities.email = emailMatch[1];
  }

  // URL extraction
  const urlMatch = text.match(/(https?:\/\/[^\s]+)/);
  if (urlMatch) {
    extractedEntities.url = urlMatch[1];
  }

  // Platform extraction (common platforms)
  const platforms = ['paytm', 'phonepe', 'gpay', 'whatsapp', 'instagram', 'facebook', 'telegram'];
  for (const platform of platforms) {
    if (lowerText.includes(platform)) {
      extractedEntities.platform = platform;
      break;
    }
  }

  return {
    category,
    extractedEntities,
    confidenceScore: 0.75, // Mock confidence
  };
};

/**
 * Map ML service category format to backend category format
 * ML service returns: FINANCIAL_FRAUD
 * Backend expects: Financial Fraud
 */
const mapMLCategoryToBackendCategory = (mlCategory) => {
  const categoryMap = {
    'FINANCIAL_FRAUD': 'Financial Fraud',
    'SCAM_CALL_SOCIAL_ENGINEERING': 'Scam Calls & Social Engineering',
    'PHISHING_MALICIOUS_LINK': 'Phishing & Malicious Links',
    'ATTEMPTED_FRAUD': 'Attempted Fraud',
    'DATA_THEFT_BLACKMAIL': 'Data Theft / Blackmail / Sextortion',
    'CYBER_HARASSMENT_IMPERSONATION': 'Cyber Harassment / Impersonation',
    'OTHER': 'Other Cybercrime',
  };

  // Return mapped category or default to Other Cybercrime
  return categoryMap[mlCategory] || 'Other Cybercrime';
};

/**
 * Call FastAPI ML service
 */
export const analyzeComplaintText = async (text) => {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    throw new Error('Text is required for analysis');
  }

  const config = getMLServiceConfig();
  
  // If ML service is disabled, use mock
  if (!config.enabled) {
    console.log('📝 ML Service disabled, using mock response');
    return generateMockResponse(text);
  }

  const requestUrl = `${config.url}/analyze`;
  console.log('🚀 Calling ML Service:', requestUrl);
  console.log('📤 Request payload:', { text: text.substring(0, 100) + '...' });

  try {
    const response = await axios.post(
      requestUrl,
      { text: text.trim() },
      {
        timeout: 5000, // 5 second timeout
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    console.log('✅ ML Service response received');
    console.log('📥 Response data:', {
      category: response.data?.category,
      confidenceScore: response.data?.confidenceScore,
      entitiesCount: Object.keys(response.data?.extractedEntities || {}).length,
      extractedEntities: response.data?.extractedEntities
    });

    if (response.data && response.data.category) {
      // Map ML service category format to backend format
      const backendCategory = mapMLCategoryToBackendCategory(response.data.category);
      
      console.log('🔄 Category mapping:', {
        mlCategory: response.data.category,
        backendCategory: backendCategory
      });

      // Clean up extractedEntities (remove null values for cleaner storage)
      const cleanedEntities = {};
      if (response.data.extractedEntities) {
        Object.keys(response.data.extractedEntities).forEach(key => {
          if (response.data.extractedEntities[key] !== null && response.data.extractedEntities[key] !== undefined) {
            cleanedEntities[key] = response.data.extractedEntities[key];
          }
        });
      }

      return {
        category: backendCategory,
        extractedEntities: cleanedEntities,
        confidenceScore: response.data.confidenceScore || 0.8,
      };
    }

    throw new Error('Invalid response from ML service');
  } catch (error) {
    // Fallback to mock on any error
    console.warn('⚠️ ML Service unavailable, using mock response');
    console.warn('   Error:', error.message);
    if (error.response) {
      console.warn('   Response status:', error.response.status);
      console.warn('   Response data:', error.response.data);
    } else if (error.request) {
      console.warn('   No response received - service might be down');
      console.warn('   Request URL:', requestUrl);
    }
    return generateMockResponse(text);
  }
};

