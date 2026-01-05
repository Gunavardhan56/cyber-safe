import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { ArrowLeft, Heart, HelpCircle, BookOpen, Phone, MessageCircle } from 'lucide-react';
import { supportMessages } from '../utils/mockData';

const Support = () => {
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState('guidance');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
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

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="fade-in">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Help & Support</h1>
            <p className="text-gray-600">Get guidance and emotional support during this process</p>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-4 mb-6 border-b">
            <button
              onClick={() => setSelectedTab('guidance')}
              className={`pb-3 px-2 font-medium transition-colors ${
                selectedTab === 'guidance'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <HelpCircle className="w-4 h-4 inline mr-2" />
              Guidance
            </button>
            <button
              onClick={() => setSelectedTab('emotional')}
              className={`pb-3 px-2 font-medium transition-colors ${
                selectedTab === 'emotional'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Heart className="w-4 h-4 inline mr-2" />
              Emotional Support
            </button>
            <button
              onClick={() => setSelectedTab('consultant')}
              className={`pb-3 px-2 font-medium transition-colors ${
                selectedTab === 'consultant'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageCircle className="w-4 h-4 inline mr-2" />
              Consultant
            </button>
          </div>

          {/* Guidance Tab */}
          {selectedTab === 'guidance' && (
            <Card className="slide-up">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  Frequently Asked Questions
                </CardTitle>
                <CardDescription>
                  Common questions about filing complaints and understanding the process
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {supportMessages.guidance.map((item, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger className="text-left">
                        {item.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-gray-700">
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>

                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-semibold text-gray-900 mb-3">Status Meanings</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-3 h-3 rounded-full bg-yellow-500 mt-1.5"></div>
                      <div>
                        <p className="font-medium text-gray-900">Submitted</p>
                        <p className="text-sm text-gray-600">Your complaint has been received</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-3 h-3 rounded-full bg-blue-500 mt-1.5"></div>
                      <div>
                        <p className="font-medium text-gray-900">Under Review</p>
                        <p className="text-sm text-gray-600">Being checked for data consistency</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-3 h-3 rounded-full bg-orange-500 mt-1.5"></div>
                      <div>
                        <p className="font-medium text-gray-900">Correction Required</p>
                        <p className="text-sm text-gray-600">Some details need to be updated</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-3 h-3 rounded-full bg-green-500 mt-1.5"></div>
                      <div>
                        <p className="font-medium text-gray-900">In Progress</p>
                        <p className="text-sm text-gray-600">Your complaint is being processed</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Emotional Support Tab */}
          {selectedTab === 'emotional' && (
            <div className="space-y-4 slide-up">
              <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-900">
                    <Heart className="w-5 h-5" />
                    You're Not Alone
                  </CardTitle>
                  <CardDescription>
                    Reassuring messages to help you through this difficult time
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {supportMessages.emotional.map((message, index) => (
                    <div key={index} className="bg-white rounded-lg p-4 border border-green-200">
                      <p className="text-gray-700 leading-relaxed">{message}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Important Reminders</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                    <p className="text-gray-700">This is not your fault. Cyber criminals are sophisticated and can trick anyone.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                    <p className="text-gray-700">Taking action by filing a complaint is the right thing to do.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                    <p className="text-gray-700">It's normal to feel stressed, angry, or anxious. These feelings will pass.</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                    <p className="text-gray-700">Stay patient. The complaint process takes time, but you're on the right path.</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Consultant Tab */}
          {selectedTab === 'consultant' && (
            <div className="space-y-4 slide-up">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-blue-600" />
                    Optional Consultation
                  </CardTitle>
                  <CardDescription>
                    Get personalized help from our support team (user-initiated only)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-900 mb-3">
                      <strong>Note:</strong> Our consultants can help you understand the process and fill forms, 
                      but they do not have authority to investigate or promise recovery.
                    </p>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-semibold text-gray-900">How can consultants help?</h3>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                      <p className="text-gray-700">Explain technical terms in simple language</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                      <p className="text-gray-700">Guide you through the complaint form</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                      <p className="text-gray-700">Answer questions about the status of your complaint</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-2"></div>
                      <p className="text-gray-700">Provide emotional support and reassurance</p>
                    </div>
                  </div>

                  <div className="pt-4">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      Request Consultation (Coming Soon)
                    </Button>
                    <p className="text-xs text-gray-500 text-center mt-2">
                      This feature will be available in a future update
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-white">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-amber-900">
                    <Phone className="w-5 h-5" />
                    External Help
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700 mb-4">
                    For urgent assistance or to speak with official authorities, contact:
                  </p>
                  <Button
                    onClick={() => window.open('tel:1930', '_blank')}
                    variant="outline"
                    className="w-full border-amber-300 text-amber-900 hover:bg-amber-100"
                  >
                    <Phone className="w-4 h-4 mr-2" />
                    Call 1930 (National Cyber Crime Helpline)
                  </Button>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    This is an official government helpline, external to CyberSafe Bridge
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Support;
