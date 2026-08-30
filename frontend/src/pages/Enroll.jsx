import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { enrollmentsAPI, classesAPI } from '../services/api';

const Enroll = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    student_name: '',
    student_email: '',
    student_phone: '',
    parent_name: '',
    parent_email: '',
    class_enrolled: classId || '',
    subject: '',
    message: '',
    preferred_contact: 'email',
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    setLoading(true);
    try {
      const response = await classesAPI.getAll();
      const classList = response.data.results || response.data;
      setClasses(classList);
      
      // If classId is provided, set the subject automatically
      if (classId) {
        const selectedClass = classList.find(c => c.id === classId);
        if (selectedClass) {
          setFormData(prev => ({
            ...prev,
            subject: selectedClass.subject,
          }));
        }
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });

    // Update subject when class is selected
    if (name === 'class_enrolled') {
      const selectedClass = classes.find(c => c.id === value);
      if (selectedClass) {
        setFormData(prev => ({
          ...prev,
          subject: selectedClass.subject,
        }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setError('');

    try {
      await enrollmentsAPI.create(formData);
      setSuccess(true);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit enrollment. Please try again.');
      window.scrollTo(0, 0);
    } finally {
      setSubmitLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto px-4"
        >
          <div className="card p-12 text-center">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Enrollment Submitted Successfully!</h1>
            <p className="text-xl text-gray-600 mb-8">
              Thank you for enrolling with Learnique. We've received your application and will contact you shortly via your preferred method.
            </p>
            <p className="text-gray-600 mb-8">
              You should receive a confirmation email at <strong>{formData.student_email}</strong> and <strong>{formData.parent_email}</strong>.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/')}
                className="btn btn-primary"
              >
                Back to Home
              </button>
              <button
                onClick={() => navigate('/classes')}
                className="btn btn-outline"
              >
                Browse More Classes
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="gradient-bg py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-white"
          >
            <h1 className="text-5xl md:text-6xl font-heading font-bold mb-6">Enroll Now</h1>
            <p className="text-xl md:text-2xl max-w-3xl mx-auto">
              Start your learning journey with Learnique today
            </p>
          </motion.div>
        </div>
      </section>

      {/* Enrollment Form */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-8 md:p-12"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Enrollment Form</h2>
            <p className="text-gray-600 mb-8">
              Fill in the details below to complete your enrollment. We'll get back to you within 24 hours.
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Student Information */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Student Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Student Full Name *
                    </label>
                    <input
                      type="text"
                      name="student_name"
                      value={formData.student_name}
                      onChange={handleChange}
                      required
                      className="input-field"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Student Email *
                    </label>
                    <input
                      type="email"
                      name="student_email"
                      value={formData.student_email}
                      onChange={handleChange}
                      required
                      className="input-field"
                      placeholder="john@example.com"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Student Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="student_phone"
                      value={formData.student_phone}
                      onChange={handleChange}
                      required
                      className="input-field"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>
              </div>

              {/* Parent/Guardian Information */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Parent/Guardian Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Parent/Guardian Name *
                    </label>
                    <input
                      type="text"
                      name="parent_name"
                      value={formData.parent_name}
                      onChange={handleChange}
                      required
                      className="input-field"
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Parent/Guardian Email *
                    </label>
                    <input
                      type="email"
                      name="parent_email"
                      value={formData.parent_email}
                      onChange={handleChange}
                      required
                      className="input-field"
                      placeholder="jane@example.com"
                    />
                  </div>
                </div>
              </div>

              {/* Class Selection */}
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Class Selection</h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Class *
                    </label>
                    <select
                      name="class_enrolled"
                      value={formData.class_enrolled}
                      onChange={handleChange}
                      required
                      disabled={loading}
                      className="input-field"
                    >
                      <option value="">Choose a class...</option>
                      {classes.map((classItem) => (
                        <option key={classItem.id} value={classItem.id}>
                          {classItem.name} - {classItem.subject} ({classItem.grade_level}) - ${classItem.fees}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Preferred Contact Method *
                    </label>
                    <select
                      name="preferred_contact"
                      value={formData.preferred_contact}
                      onChange={handleChange}
                      required
                      className="input-field"
                    >
                      <option value="email">Email</option>
                      <option value="phone">Phone</option>
                      <option value="both">Both Email and Phone</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Additional Message or Questions
                    </label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      rows="4"
                      className="input-field"
                      placeholder="Any specific requirements, questions, or information you'd like to share..."
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-6 border-t">
                <button
                  type="submit"
                  disabled={submitLoading || loading}
                  className="btn btn-primary w-full md:w-auto px-12"
                >
                  {submitLoading ? 'Submitting...' : 'Submit Enrollment'}
                </button>
                <p className="text-sm text-gray-500 mt-4">
                  By submitting this form, you agree to our terms and conditions. We'll contact you within 24 hours to confirm your enrollment.
                </p>
              </div>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Enroll;
