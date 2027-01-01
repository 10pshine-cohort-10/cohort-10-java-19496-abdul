import { useEffect, useRef } from 'react';

const ViewContactModal = ({ isOpen, onClose, contact }) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = document.activeElement;
    dialogRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = dialogRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables || focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen || !contact) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Contact details"
        className="bg-white rounded-xl shadow-lg w-full max-w-xl max-h-[90vh] overflow-y-auto outline-none"
      >
        <div className="flex justify-between items-center p-6 border-b">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Contact Details</h3>
            <p className="text-sm text-gray-500 mt-1">Full profile information.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" aria-label="Close modal">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-lg font-bold">
              {contact.firstName?.[0]}{contact.lastName?.[0]}
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900">{contact.firstName} {contact.lastName}</h4>
              <p className="text-sm text-gray-500">{contact.title || 'No title'}</p>
            </div>
          </div>

          <div>
            <h5 className="text-sm font-semibold text-gray-700 mb-2">Email Addresses</h5>
            {contact.emails?.length > 0 ? (
              <ul className="space-y-2">
                {contact.emails.map((email, index) => (
                  <li key={index} className="flex items-center gap-3 text-sm">
                    <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-semibold capitalize">
                      {email.label}
                    </span>
                    <span className="text-gray-700">{email.address}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400">No emails</p>
            )}
          </div>

          <div>
            <h5 className="text-sm font-semibold text-gray-700 mb-2">Phone Numbers</h5>
            {contact.phones?.length > 0 ? (
              <ul className="space-y-2">
                {contact.phones.map((phone, index) => (
                  <li key={index} className="flex items-center gap-3 text-sm">
                    <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded text-xs font-semibold capitalize">
                      {phone.label}
                    </span>
                    <span className="text-gray-700">{phone.number}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400">No phone numbers</p>
            )}
          </div>
        </div>

        <div className="flex justify-end px-6 py-4 border-t bg-gray-50">
          <button onClick={onClose} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewContactModal;