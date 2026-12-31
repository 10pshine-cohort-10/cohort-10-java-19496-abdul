import { useState, useEffect } from 'react';
import { updateContact } from '../services/api';

const EditContactModal = ({ isOpen, onClose, onSuccess, token, contact }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    title: '',
    emails: [{ label: 'work', address: '' }],
    phones: [{ label: 'work', number: '' }],
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (contact) {
      setFormData({
        firstName: contact.firstName || '',
        lastName: contact.lastName || '',
        title: contact.title || '',
        emails: contact.emails?.length > 0 ? contact.emails : [{ label: 'work', address: '' }],
        phones: contact.phones?.length > 0 ? contact.phones : [{ label: 'work', number: '' }],
      });
    }
  }, [contact]);

  if (!isOpen || !contact) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleEmailChange = (index, field, value) => {
    const updated = [...formData.emails];
    updated[index][field] = value;
    setFormData({ ...formData, emails: updated });
  };

  const handlePhoneChange = (index, field, value) => {
    const updated = [...formData.phones];
    updated[index][field] = value;
    setFormData({ ...formData, phones: updated });
  };

  const addEmail = () => setFormData({ ...formData, emails: [...formData.emails, { label: 'personal', address: '' }] });
  const removeEmail = (index) => {
    if (formData.emails.length > 1) {
      setFormData({ ...formData, emails: formData.emails.filter((_, i) => i !== index) });
    }
  };

  const addPhone = () => setFormData({ ...formData, phones: [...formData.phones, { label: 'home', number: '' }] });
  const removePhone = (index) => {
    if (formData.phones.length > 1) {
      setFormData({ ...formData, phones: formData.phones.filter((_, i) => i !== index) });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError('');

    try {
      await updateContact(contact.id, formData, token);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update contact.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Edit Contact</h3>
            <p className="text-sm text-gray-500 mt-1">Update contact details.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" aria-label="Close modal">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">First Name</label>
              <input type="text" name="firstName" required value={formData.firstName} onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Last Name</label>
              <input type="text" name="lastName" required value={formData.lastName} onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title</label>
            <input type="text" name="title" value={formData.title} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-gray-700">Email Addresses</label>
              <button type="button" onClick={addEmail} className="text-blue-600 text-sm font-medium">+ Add another</button>
            </div>
            {formData.emails.map((email, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <select value={email.label} onChange={(e) => handleEmailChange(index, 'label', e.target.value)}
                  className="w-32 px-2 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="work">Work</option>
                  <option value="personal">Personal</option>
                  <option value="other">Other</option>
                </select>
                <input type="email" required value={email.address}
                  onChange={(e) => handleEmailChange(index, 'address', e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                {formData.emails.length > 1 && (
                  <button type="button" onClick={() => removeEmail(index)} className="text-red-500" aria-label="Remove email">×</button>
                )}
              </div>
            ))}
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-gray-700">Phone Numbers</label>
              <button type="button" onClick={addPhone} className="text-blue-600 text-sm font-medium">+ Add another</button>
            </div>
            {formData.phones.map((phone, index) => (
              <div key={index} className="flex gap-2 mb-2">
                <select value={phone.label} onChange={(e) => handlePhoneChange(index, 'label', e.target.value)}
                  className="w-32 px-2 py-2 border border-gray-300 rounded-lg text-sm">
                  <option value="work">Work</option>
                  <option value="home">Home</option>
                  <option value="personal">Personal</option>
                </select>
                <input type="text" required value={phone.number}
                  onChange={(e) => handlePhoneChange(index, 'number', e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
                {formData.phones.length > 1 && (
                  <button type="button" onClick={() => removePhone(index)} className="text-red-500" aria-label="Remove phone">×</button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-50">
              {isSubmitting ? 'Updating...' : 'Update Contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditContactModal;