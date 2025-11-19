import { useState, useEffect } from 'react';
import { documentStorage } from '../utils/storage';
import './Documents.css';

const Documents = () => {
    const [documents, setDocuments] = useState([]);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = () => {
        const allDocs = documentStorage.getAll();
        setDocuments(allDocs);
    };

    const handleFileUpload = (e, category) => {
        const files = Array.from(e.target.files);

        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const newDoc = {
                    id: Date.now().toString() + Math.random(),
                    name: file.name,
                    category: category,
                    size: file.size,
                    type: file.type,
                    uploadDate: new Date().toISOString(),
                    data: event.target.result
                };

                documentStorage.save(newDoc);
                loadDocuments();
            };
            reader.readAsDataURL(file);
        });
    };

    const handleDelete = (id) => {
        if (confirm('Biztosan törli ezt a dokumentumot?')) {
            documentStorage.delete(id);
            loadDocuments();
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    const categories = [
        { id: 'strategy', name: 'Stratégia', icon: '🎯' },
        { id: 'organization', name: 'Szervezet', icon: '👥' },
        { id: 'processes', name: 'Folyamatok', icon: '⚙️' },
        { id: 'financial', name: 'Pénzügy', icon: '💰' },
        { id: 'other', name: 'Egyéb', icon: '📄' }
    ];

    const filteredDocs = filter === 'all'
        ? documents
        : documents.filter(doc => doc.category === filter);

    return (
        <div className="documents-page">
            <div className="container">
                <header className="page-header">
                    <div>
                        <h1 className="page-title">Dokumentumkezelés</h1>
                        <p className="page-subtitle">
                            Dokumentumok feltöltése és rendszerezése
                        </p>
                    </div>
                </header>

                {/* Upload Section */}
                <section className="upload-section">
                    <h2 className="section-title">Dokumentum Feltöltése</h2>
                    <div className="upload-grid grid grid-3">
                        {categories.map(category => (
                            <div key={category.id} className="upload-card card-glass">
                                <div className="upload-icon">{category.icon}</div>
                                <h3 className="upload-title">{category.name}</h3>
                                <label className="upload-button btn btn-primary">
                                    <input
                                        type="file"
                                        multiple
                                        onChange={(e) => handleFileUpload(e, category.id)}
                                        style={{ display: 'none' }}
                                    />
                                    📤 Feltöltés
                                </label>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Filter Section */}
                <section className="filter-section">
                    <h2 className="section-title">Dokumentumok</h2>
                    <div className="filter-buttons">
                        <button
                            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setFilter('all')}
                        >
                            Összes ({documents.length})
                        </button>
                        {categories.map(category => {
                            const count = documents.filter(d => d.category === category.id).length;
                            return (
                                <button
                                    key={category.id}
                                    className={`btn ${filter === category.id ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => setFilter(category.id)}
                                >
                                    {category.icon} {category.name} ({count})
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Documents List */}
                <section className="documents-list">
                    {filteredDocs.length === 0 ? (
                        <div className="empty-state card-glass">
                            <div className="empty-icon">📁</div>
                            <h3>Nincsenek dokumentumok</h3>
                            <p>Töltsön fel dokumentumokat a fenti kategóriák egyikébe</p>
                        </div>
                    ) : (
                        <div className="documents-grid">
                            {filteredDocs.map(doc => {
                                const category = categories.find(c => c.id === doc.category);
                                return (
                                    <div key={doc.id} className="document-card card">
                                        <div className="doc-header">
                                            <div className="doc-icon">{category?.icon || '📄'}</div>
                                            <button
                                                className="btn-delete"
                                                onClick={() => handleDelete(doc.id)}
                                                aria-label="Törlés"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                        <h3 className="doc-name" title={doc.name}>{doc.name}</h3>
                                        <div className="doc-meta">
                                            <span className="badge badge-info">{category?.name}</span>
                                            <span className="doc-size">{formatFileSize(doc.size)}</span>
                                        </div>
                                        <div className="doc-date">
                                            {new Date(doc.uploadDate).toLocaleDateString('hu-HU')}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};

export default Documents;
