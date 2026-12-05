
import { useState } from 'react';
import { X, Plus, Globe } from 'lucide-react';

const AddWebsiteModal = ({ isOpen, onClose, onAdd }) => {
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!name.trim() || !url.trim()) {
            alert('Please enter both name and URL');
            return;
        }

        try {
            await onAdd({ name: name.trim(), url: url.trim() });
            setName('');
            setUrl('');
            onClose();
        } catch (error) {
            alert(error.response?.data?.message || 'Unable to add website');
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <div className="modal-icon">
                            <Globe size={22} />
                        </div>
                        <h2>Add Website</h2>
                        <p>Enter the website you want to monitor.</p>
                    </div>

                    <button onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    <label>Website Name</label>
                    <input
                        placeholder="e.g. Google"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        required
                    />

                    <label>Website URL</label>
                    <input
                        type="url"
                        placeholder="https://example.com"
                        value={url}
                        onChange={e => setUrl(e.target.value)}
                        required
                    />

                    <div className="modal-actions">
                        <button type="button" className="cancel-btn" onClick={onClose}>
                            Cancel
                        </button>

                        <button type="submit" className="primary-btn">
                            <Plus size={17} />
                            Add Website
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddWebsiteModal;
