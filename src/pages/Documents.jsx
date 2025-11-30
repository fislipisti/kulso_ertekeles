import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { documentStorage, evaluationResultsStorage } from '../utils/storage';
import {
    DOCUMENT_CATEGORIES,
    getRequiredDocuments,
    getFileSizeStatus,
    isFileAccepted,
    FILE_SIZE_LIMITS
} from '../data/documentCategories';
import './Documents.css';

const Documents = () => {
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [viewMode, setViewMode] = useState('upload'); // 'upload' or 'checklist'
    const [uploadingTo, setUploadingTo] = useState(null);

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = () => {
        const allDocs = documentStorage.getAll();
        setDocuments(allDocs);
    };

    const handleFileUpload = async (e, subcategory) => {
        const files = Array.from(e.target.files);

        for (const file of files) {
            // Validate file type
            if (!isFileAccepted(file.name, subcategory.id)) {
                alert(`A fájl formátuma nem támogatott. Elfogadott formátumok: ${subcategory.acceptedFormats.join(', ')}`);
                continue;
            }

            // Validate file size
            if (file.size > FILE_SIZE_LIMITS.MAX) {
                alert(`A fájl túl nagy (${formatFileSize(file.size)}). Maximum méret: ${formatFileSize(FILE_SIZE_LIMITS.MAX)}`);
                continue;
            }

            const reader = new FileReader();
            reader.onload = (event) => {
                const newDoc = {
                    id: Date.now().toString() + Math.random(),
                    name: file.name,
                    categoryId: subcategory.categoryId,
                    subcategoryId: subcategory.id,
                    subcategoryName: subcategory.name,
                    size: file.size,
                    type: file.type,
                    uploadDate: new Date().toISOString(),
                    data: event.target.result,
                    extractedText: null // Will be populated later if needed
                };

                documentStorage.save(newDoc);
                loadDocuments();
            };
            reader.readAsDataURL(file);
        }

        // Reset file input
        e.target.value = '';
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

    const getSubcategoryDocuments = (subcategoryId) => {
        return documentStorage.getVersions(subcategoryId);
    };

    const getCompletionPercentage = () => {
        const required = getRequiredDocuments();
        const completed = required.filter(doc => documentStorage.hasDocument(doc.id));
        return Math.round((completed.length / required.length) * 100);
    };

    const renderUploadView = () => {
        const category = selectedCategory
            ? DOCUMENT_CATEGORIES.find(c => c.id === selectedCategory)
            : null;

        return (
            <div className="upload-view">
                {/* Category Selection */}
                <div className="category-selector">
                    <h2 className="section-title">Válasszon Kategóriát</h2>
                    <div className="category-grid">
                        {DOCUMENT_CATEGORIES.map(cat => (
                            <button
                                key={cat.id}
                                className={`category-card ${selectedCategory === cat.id ? 'active' : ''}`}
                                onClick={() => setSelectedCategory(cat.id)}
                            >
                                <div className="category-icon">{cat.icon}</div>
                                <h3 className="category-name">{cat.name}</h3>
                                <p className="category-description">{cat.description}</p>
                                <div className="category-stats">
                                    {documentStorage.getByCategory(cat.id).length} dokumentum
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Subcategory Upload */}
                {category && (
                    <div className="subcategory-section">
                        <h2 className="section-title">
                            {category.icon} {category.name}
                        </h2>
                        <div className="subcategory-grid">
                            {category.subcategories.map(sub => {
                                const docs = getSubcategoryDocuments(sub.id);
                                const sizeStatus = docs.length > 0 ? getFileSizeStatus(docs[0].size) : null;

                                return (
                                    <div key={sub.id} className="subcategory-card card">
                                        <div className="subcategory-header">
                                            <h3 className="subcategory-name">
                                                {sub.name}
                                                {sub.required && <span className="badge badge-danger">Kötelező</span>}
                                            </h3>
                                        </div>
                                        <p className="subcategory-description">{sub.description}</p>

                                        {/* Uploaded Documents */}
                                        {docs.length > 0 && (
                                            <div className="uploaded-docs">
                                                {docs.map(doc => (
                                                    <div key={doc.id} className="uploaded-doc">
                                                        <div className="doc-info">
                                                            <span className="doc-name" title={doc.name}>
                                                                📄 {doc.name}
                                                            </span>
                                                            <span className="badge badge-info">v{doc.version}</span>
                                                        </div>
                                                        <div className="doc-meta">
                                                            <span className={`file-size size-${sizeStatus?.status}`}>
                                                                {formatFileSize(doc.size)}
                                                            </span>
                                                            <button
                                                                className="btn-icon btn-delete"
                                                                onClick={() => handleDelete(doc.id)}
                                                                title="Törlés"
                                                            >
                                                                🗑️
                                                            </button>
                                                        </div>

                                                        {sub.aiEvaluationEnabled && (
                                                            <div className="doc-actions">
                                                                <button
                                                                    className="btn-evaluate"
                                                                    onClick={() => navigate(`/ai-evaluation?documentId=${doc.id}`)}
                                                                >
                                                                    🤖 Értékelés
                                                                    {(() => {
                                                                        const stats = evaluationResultsStorage.getDocumentStatus(doc.id, sub.relatedCriteria || []);
                                                                        if (stats.evaluatedCount > 0) {
                                                                            return <span className="eval-badge">{stats.percentage}%</span>;
                                                                        }
                                                                        return null;
                                                                    })()}
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                                {docs.length < 2 && (
                                                    <p className="version-info">
                                                        💡 Még {2 - docs.length} verzió feltölthető
                                                    </p>
                                                )}
                                            </div>
                                        )
                                        }

                                        {/* Upload Button */}
                                        <label className="upload-button btn btn-primary">
                                            <input
                                                type="file"
                                                accept={sub.acceptedFormats.join(',')}
                                                onChange={(e) => handleFileUpload(e, { ...sub, categoryId: category.id })}
                                                style={{ display: 'none' }}
                                            />
                                            📤 {docs.length > 0 ? 'Új verzió feltöltése' : 'Feltöltés'}
                                        </label>

                                        <div className="accepted-formats">
                                            Elfogadott: {sub.acceptedFormats.join(', ')}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div >
                )}
            </div >
        );
    };

    const renderChecklistView = () => {
        const required = getRequiredDocuments();
        const completionPercentage = getCompletionPercentage();

        return (
            <div className="checklist-view">
                <div className="checklist-header card">
                    <h2 className="section-title">Kötelező Dokumentumok Ellenőrzőlistája</h2>
                    <div className="completion-stats">
                        <div className="completion-bar">
                            <div
                                className="completion-fill"
                                style={{ width: `${completionPercentage}%` }}
                            />
                        </div>
                        <p className="completion-text">
                            {required.filter(doc => documentStorage.hasDocument(doc.id)).length} / {required.length} dokumentum feltöltve
                            ({completionPercentage}%)
                        </p>
                    </div>
                </div>

                <div className="checklist-categories">
                    {DOCUMENT_CATEGORIES.map(cat => {
                        const requiredInCategory = cat.subcategories.filter(sub => sub.required);
                        if (requiredInCategory.length === 0) return null;

                        return (
                            <div key={cat.id} className="checklist-category card">
                                <h3 className="category-title">
                                    {cat.icon} {cat.name}
                                </h3>
                                <ul className="checklist-items">
                                    {requiredInCategory.map(sub => {
                                        const hasDoc = documentStorage.hasDocument(sub.id);
                                        const docs = getSubcategoryDocuments(sub.id);

                                        return (
                                            <li key={sub.id} className={`checklist-item ${hasDoc ? 'completed' : 'missing'}`}>
                                                <span className="status-icon">
                                                    {hasDoc ? '✅' : '⚠️'}
                                                </span>
                                                <div className="item-content">
                                                    <span className="item-name">{sub.name}</span>
                                                    {hasDoc && docs.length > 0 && (
                                                        <span className="item-meta">
                                                            {docs.length} verzió • {formatFileSize(docs[0].size)}
                                                        </span>
                                                    )}
                                                </div>
                                                {!hasDoc && (
                                                    <button
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => {
                                                            setViewMode('upload');
                                                            setSelectedCategory(cat.id);
                                                        }}
                                                    >
                                                        Feltöltés
                                                    </button>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <div className="documents-page">
            <div className="container">
                <header className="page-header">
                    <div>
                        <h1 className="page-title">Dokumentumkezelés</h1>
                        <p className="page-subtitle">
                            Külső értékelési dokumentumok feltöltése és rendszerezése
                        </p>
                    </div>
                    <div className="header-actions">
                        <button
                            className={`btn ${viewMode === 'upload' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setViewMode('upload')}
                        >
                            📤 Feltöltés
                        </button>
                        <button
                            className={`btn ${viewMode === 'checklist' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setViewMode('checklist')}
                        >
                            ✓ Ellenőrzőlista
                        </button>
                    </div>
                </header>

                {/* Completion Progress */}
                <div className="progress-card card-glass">
                    <div className="progress-info">
                        <span className="progress-label">Teljesítés</span>
                        <span className="progress-value">{getCompletionPercentage()}%</span>
                    </div>
                    <div className="progress-bar-container">
                        <div
                            className="progress-bar-fill"
                            style={{ width: `${getCompletionPercentage()}%` }}
                        />
                    </div>
                </div>

                {/* Main Content */}
                {viewMode === 'upload' ? renderUploadView() : renderChecklistView()}
            </div>
        </div>
    );
};

export default Documents;
