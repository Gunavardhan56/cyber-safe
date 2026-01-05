import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { ArrowLeft, Mic, MicOff, Send, Sparkles, Edit2, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { categories } from '../utils/mockData';
import { complaintAPI } from '../utils/api';
import CategoryForm from '../components/CategoryForm';

const NewComplaint = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: description, 2: category, 3: form
  const [description, setDescription] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [suggestedCategory, setSuggestedCategory] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [extractedData, setExtractedData] = useState({});
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check if browser supports Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-IN';

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setDescription((prev) => prev + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          toast.error('Microphone access denied. Please enable it in browser settings.');
        } else {
          toast.error('Voice input error. Please try again.');
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast.error('Voice input is not supported in your browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        toast.success('Listening... Speak now');
      } catch (error) {
        console.error('Error starting recognition:', error);
        toast.error('Failed to start voice input');
      }
    }
  };

  // Map backend category names to frontend category objects
  const mapCategoryNameToObject = (categoryName) => {
    const categoryMap = {
      'Financial Fraud': categories.find(c => c.id === 'financial'),
      'Scam Calls & Social Engineering': categories.find(c => c.id === 'scam-calls'),
      'Phishing & Malicious Links': categories.find(c => c.id === 'phishing'),
      'Attempted Fraud': categories.find(c => c.id === 'attempted-fraud'),
      'Data Theft / Blackmail / Sextortion': categories.find(c => c.id === 'data-theft'),
      'Cyber Harassment / Impersonation': categories.find(c => c.id === 'harassment'),
      'Other Cybercrime': categories.find(c => c.id === 'other'),
    };
    return categoryMap[categoryName] || categories.find(c => c.id === 'other');
  };

  const handleAnalyzeDescription = async () => {
    if (!description.trim()) {
      toast.error('Please describe your incident first');
      return;
    }

    if (description.trim().length < 20) {
      toast.error('Please provide more details about the incident');
      return;
    }

    try {
      // Call backend API to analyze description
      const result = await complaintAPI.analyzeDescription(description);
      
      if (result.success && result.data) {
        // Map backend category to frontend category object
        const category = mapCategoryNameToObject(result.data.category);
        setSuggestedCategory(category);
        setSelectedCategory(category);

        // Map extracted entities to form field names
        const extracted = {};
        const entities = result.data.extractedEntities || {};
        
        // Map backend entity names to frontend form field names
        if (entities.amount) extracted.amountLost = entities.amount;
        
        // Handle date and time - convert to datetime-local format (YYYY-MM-DDThh:mm)
        if (entities.date) {
          let dateStr = entities.date;
          
          // If date is a Date object, convert to string
          if (dateStr instanceof Date) {
            const year = dateStr.getFullYear();
            const month = String(dateStr.getMonth() + 1).padStart(2, '0');
            const day = String(dateStr.getDate()).padStart(2, '0');
            dateStr = `${year}-${month}-${day}`;
          }
          
          // If it's just a date string (YYYY-MM-DD), ensure it's in correct format
          if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
            // Add default time if time is not provided
            if (entities.time) {
              // Format time to HH:MM if needed
              let timeStr = entities.time;
              if (timeStr.length === 5 && timeStr.includes(':')) {
                extracted.dateTime = `${dateStr}T${timeStr}`;
              } else {
                // Try to parse and format time
                extracted.dateTime = `${dateStr}T00:00`;
              }
            } else {
              extracted.dateTime = `${dateStr}T00:00`;
            }
          } else if (typeof dateStr === 'string' && dateStr.includes('T')) {
            // Already has time component
            extracted.dateTime = dateStr;
          } else {
            // Fallback: use current date/time
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            extracted.dateTime = `${year}-${month}-${day}T00:00`;
          }
        }
        
        if (entities.platform) extracted.platform = entities.platform;
        if (entities.upiId) extracted.upiId = entities.upiId;
        if (entities.url) extracted.suspiciousLink = entities.url;
        if (entities.phoneNumber) extracted.callerNumber = entities.phoneNumber;

        setExtractedData(extracted);
        setStep(2);
        toast.success('Category identified!');
      }
    } catch (error) {
      toast.error(error.message || 'Failed to analyze description');
    }
  };

  const handleCategoryConfirm = () => {
    setStep(3);
  };

  const handleCategoryChange = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    setSelectedCategory(category);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/dashboard')}
            className="text-gray-600 hover:text-blue-600"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Step 1: Description */}
        {step === 1 && (
          <div className="fade-in">
            <Card className="border-blue-100 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-blue-600" />
                  Describe Your Incident
                </CardTitle>
                <CardDescription>
                  Tell us what happened in your own words. You can type or use voice input.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-900">
                    <strong>Tips:</strong> Include details like what happened, when it happened, 
                    amounts involved, platform/app used, and any other relevant information.
                  </p>
                </div>

                <div className="relative">
                  <Textarea
                    placeholder="Please describe what happened to you in simple words... For example: 'I received a call from someone claiming to be from my bank asking for OTP...'"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-[200px] text-base resize-none"
                    disabled={isListening}
                  />
                  {isListening && (
                    <div className="absolute top-3 right-3">
                      <div className="flex items-center gap-2 bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                        Recording...
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button
                    variant={isListening ? "destructive" : "outline"}
                    onClick={toggleVoiceInput}
                    className="flex-1"
                  >
                    {isListening ? (
                      <>
                        <MicOff className="w-4 h-4 mr-2" />
                        Stop Recording
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4 mr-2" />
                        Voice Input
                      </>
                    )}
                  </Button>

                  <Button
                    onClick={handleAnalyzeDescription}
                    disabled={!description.trim() || isListening}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Continue
                  </Button>
                </div>

                <p className="text-xs text-gray-500 text-center">
                  Your information is secure and will be used only for complaint processing
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 2: Category Confirmation */}
        {step === 2 && (
          <div className="fade-in space-y-6">
            <Card className="border-green-100 shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Check className="w-6 h-6 text-green-600" />
                  Confirm Category
                </CardTitle>
                <CardDescription>
                  We've identified the type of incident. Please confirm or change if needed.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
                  <p className="text-sm text-green-900 mb-3">
                    <strong>This looks like:</strong>
                  </p>
                  <p className="text-xl font-semibold text-green-900">
                    {suggestedCategory?.name}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">
                    Or select a different category:
                  </label>
                  <select
                    value={selectedCategory?.id}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                  <Button
                    onClick={handleCategoryConfirm}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Confirm Category
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Show original description */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Edit2 className="w-5 h-5" />
                  Your Description
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 whitespace-pre-wrap">{description}</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 3: Category Form */}
        {step === 3 && selectedCategory && (
          <CategoryForm
            category={selectedCategory}
            initialData={{ ...extractedData, description }}
            onBack={() => setStep(2)}
          />
        )}
      </main>
    </div>
  );
};

export default NewComplaint;
